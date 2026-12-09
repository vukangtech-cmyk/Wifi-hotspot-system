import React, { useState } from 'react';
import { HotspotPlan, PaymentMethod } from '../../types';
import { useHotspot } from '../../context/HotspotContext';
import {
  X,
  CreditCard,
  Smartphone,
  Ticket,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  ArrowRight,
  ShieldCheck,
  Zap
} from 'lucide-react';

interface PaymentModalProps {
  plan: HotspotPlan;
  onClose: () => void;
  onSuccess: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ plan, onClose, onSuccess }) => {
  const { processPaymentAndConnect, config } = useHotspot();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mpesa');
  const [phoneNumber, setPhoneNumber] = useState('0712 345 678');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('882');
  const [cardName, setCardName] = useState('John Doe');

  const [isProcessing, setIsProcessing] = useState(false);
  const [stkPushStep, setStkPushStep] = useState<'idle' | 'sending' | 'prompt' | 'verifying' | 'success'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsProcessing(true);

    if (paymentMethod === 'mpesa') {
      if (!phoneNumber.trim()) {
        setErrorMsg('Please enter a valid mobile phone number for STK Push');
        setIsProcessing(false);
        return;
      }

      setStkPushStep('sending');
      // Step 1: Initiating STK Push request to Safaricom/Daraja gateway
      await new Promise((r) => setTimeout(r, 1200));

      setStkPushStep('prompt');
      // Step 2: Waiting for user PIN input on phone
      await new Promise((r) => setTimeout(r, 2000));

      setStkPushStep('verifying');
      // Step 3: Verifying M-Pesa callback & RADIUS authentication
      await new Promise((r) => setTimeout(r, 1500));

      const res = await processPaymentAndConnect(plan, 'mpesa', phoneNumber);
      if (res.success) {
        setStkPushStep('success');
        setTimeout(() => {
          setIsProcessing(false);
          onSuccess();
        }, 1000);
      } else {
        setErrorMsg(res.message);
        setIsProcessing(false);
        setStkPushStep('idle');
      }
    } else {
      // Card payment simulation
      await new Promise((r) => setTimeout(r, 2000));
      const res = await processPaymentAndConnect(plan, 'card', `${cardName} (${cardNumber.slice(-4)})`);
      if (res.success) {
        setIsProcessing(false);
        onSuccess();
      } else {
        setErrorMsg(res.message);
        setIsProcessing(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
              Hotspot Billing Gateway
            </span>
            <h3 className="text-xl font-black text-white">{plan.name}</h3>
          </div>
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Plan summary badge */}
        <div className="bg-slate-950/60 px-6 py-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs text-slate-300">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>Speed: <strong>{plan.speedDownMbps} Mbps</strong></span>
            <span>•</span>
            <span>Duration: <strong>{plan.durationMinutes >= 1440 ? `${plan.durationMinutes / 1440} Day(s)` : `${plan.durationMinutes / 60} Hour(s)`}</strong></span>
          </div>
          <div className="text-right">
            <span className="text-lg font-black text-white font-mono">
              ${plan.price.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Content & Payment Methods */}
        <div className="p-6">
          {stkPushStep !== 'idle' && paymentMethod === 'mpesa' ? (
            /* STK Push Live Status Screen */
            <div className="py-8 text-center space-y-4">
              {stkPushStep === 'sending' && (
                <div className="space-y-3">
                  <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Loader2 className="w-8 h-8 animate-spin" />
                  </div>
                  <h4 className="text-lg font-bold text-white">Sending STK Push Prompt...</h4>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Initiating secure USSD payment request to {phoneNumber}
                  </p>
                </div>
              )}

              {stkPushStep === 'prompt' && (
                <div className="space-y-3 animate-in zoom-in-95">
                  <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 animate-pulse">
                    <Smartphone className="w-8 h-8" />
                  </div>
                  <h4 className="text-lg font-bold text-emerald-400">Check Your Phone Now!</h4>
                  <p className="text-sm text-slate-200 font-medium max-w-sm mx-auto">
                    Enter your M-Pesa PIN on your mobile device to authorize payment of <strong className="text-white">${plan.price.toFixed(2)}</strong>
                  </p>
                  <div className="inline-block px-3 py-1 bg-slate-800 rounded-full text-xs font-mono text-slate-400">
                    Awaiting PIN confirmation...
                  </div>
                </div>
              )}

              {stkPushStep === 'verifying' && (
                <div className="space-y-3">
                  <div className="w-16 h-16 mx-auto rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                    <Loader2 className="w-8 h-8 animate-spin" />
                  </div>
                  <h4 className="text-lg font-bold text-white">Authorizing Wi-Fi RADIUS Session...</h4>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Payment verified. Provisioning high-speed bandwidth lease...
                  </p>
                </div>
              )}

              {stkPushStep === 'success' && (
                <div className="space-y-3 animate-in zoom-in-95">
                  <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h4 className="text-xl font-black text-white">Payment Confirmed!</h4>
                  <p className="text-xs text-slate-400">Unlocking your connection now...</p>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handlePay} className="space-y-5">
              {/* Payment Method Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2">
                  Select Payment Option
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('mpesa')}
                    className={`p-3 rounded-2xl border text-left flex items-center space-x-3 transition-all ${
                      paymentMethod === 'mpesa'
                        ? 'border-emerald-500 bg-emerald-950/30 text-white shadow-sm shadow-emerald-500/20'
                        : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Mobile Money</div>
                      <div className="text-[10px] text-slate-400">M-Pesa / STK Push</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3 rounded-2xl border text-left flex items-center space-x-3 transition-all ${
                      paymentMethod === 'card'
                        ? 'border-blue-500 bg-blue-950/30 text-white shadow-sm shadow-blue-500/20'
                        : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Credit / Debit Card</div>
                      <div className="text-[10px] text-slate-400">Visa / Mastercard</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Mobile Money Details */}
              {paymentMethod === 'mpesa' && (
                <div className="space-y-3 bg-slate-950/50 p-4 rounded-2xl border border-slate-800">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      M-Pesa / Mobile Phone Number
                    </label>
                    <div className="relative">
                      <Smartphone className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="e.g. 0712 345 678 or +254..."
                        className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                        required
                      />
                    </div>
                  </div>
                  <div className="text-[11px] text-emerald-400/90 flex items-start space-x-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span>
                      Instant STK Push: You will receive a prompt directly on this handset asking for your PIN to release ${plan.price.toFixed(2)}.
                    </span>
                  </div>
                </div>
              )}

              {/* Card Details */}
              {paymentMethod === 'card' && (
                <div className="space-y-3 bg-slate-950/50 p-4 rounded-2xl border border-slate-800">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Cardholder Full Name
                    </label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Card Number
                    </label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 font-mono"
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Expires (MM/YY)
                      </label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        CVC Security Code
                      </label>
                      <input
                        type="text"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500 font-mono"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-950/50 border border-red-800 text-red-300 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg shadow-blue-500/25 flex items-center justify-center space-x-2 transition-all cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Secure Payment...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>
                      Pay ${plan.price.toFixed(2)} & Connect Now
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center space-x-2 text-[11px] text-slate-500">
                <Lock className="w-3 h-3" />
                <span>256-bit TLS encrypted transaction • Instant Gateway Callback</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
