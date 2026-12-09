import React, { useState } from 'react';
import { useHotspot } from '../../context/HotspotContext';
import { HotspotPlan } from '../../types';
import { ActiveSessionCard } from './ActiveSessionCard';
import { PaymentModal } from './PaymentModal';
import {
  Wifi,
  Ticket,
  Zap,
  Clock,
  Shield,
  Smartphone,
  Check,
  Sparkles,
  ArrowRight,
  ExternalLink,
  PhoneCall,
  HelpCircle,
  AlertCircle
} from 'lucide-react';

export const PortalView: React.FC = () => {
  const {
    config,
    plans,
    activeSession,
    redeemVoucher,
    connectFreeTrial,
    vouchers
  } = useHotspot();

  const [voucherInput, setVoucherInput] = useState('');
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [voucherSuccess, setVoucherSuccess] = useState<string | null>(null);
  const [selectedPlanForPayment, setSelectedPlanForPayment] = useState<HotspotPlan | null>(null);
  const [freeTrialNotice, setFreeTrialNotice] = useState<string | null>(null);

  // Grab an unused voucher for easy 1-click testing
  const sampleUnusedVoucher = vouchers.find((v) => v.status === 'unused');

  const handleVoucherRedeem = (e: React.FormEvent) => {
    e.preventDefault();
    setVoucherError(null);
    setVoucherSuccess(null);

    if (!voucherInput.trim()) {
      setVoucherError('Please enter a voucher code');
      return;
    }

    const result = redeemVoucher(voucherInput.trim());
    if (result.success) {
      setVoucherSuccess(result.message);
      setVoucherInput('');
    } else {
      setVoucherError(result.message);
    }
  };

  const handleFreeTrialClick = () => {
    const res = connectFreeTrial();
    if (res.success) {
      setFreeTrialNotice(res.message);
    } else {
      setVoucherError(res.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* If connected, showcase Active Session */}
      {activeSession ? (
        <ActiveSessionCard />
      ) : (
        <>
          {/* Hero Captive Portal Header */}
          <div className="text-center space-y-4 max-w-2xl mx-auto pt-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
              <Wifi className="w-3.5 h-3.5 animate-pulse" />
              <span>SSID: <strong>{config.ssid}</strong> • Gigabit Fiber Network</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              {config.welcomeHeadline}
            </h1>

            <p className="text-sm sm:text-base text-slate-300">
              {config.welcomeSubheadline}
            </p>
          </div>

          {/* Quick Free Trial Banner */}
          {config.allowFreeTrial && (
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-900/60 via-indigo-900/40 to-slate-900 border border-blue-500/30 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
              <div className="flex items-center space-x-3 text-left">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <div className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                    Complimentary Access
                  </div>
                  <h3 className="text-base font-bold text-white">
                    Need quick internet? Get a {config.freeTrialMinutes}-Minute Free Speed Pass!
                  </h3>
                  <p className="text-xs text-slate-300">
                    Up to {config.freeTrialSpeedMbps} Mbps. Instant activation, no credit card or phone required.
                  </p>
                </div>
              </div>
              <button
                onClick={handleFreeTrialClick}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 transition-all shadow-md shadow-cyan-500/20 shrink-0 cursor-pointer"
              >
                Claim {config.freeTrialMinutes}m Free Pass
              </button>
            </div>
          )}

          {/* Voucher PIN Redemption Box */}
          <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-6 sm:p-8 shadow-xl">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start space-x-2 text-xs font-bold text-blue-400 uppercase tracking-wider">
                  <Ticket className="w-4 h-4" />
                  <span>Prepaid Scratch Card / Voucher</span>
                </div>
                <h3 className="text-xl font-bold text-white">
                  Have a Wi-Fi Voucher PIN?
                </h3>
                <p className="text-xs text-slate-400">
                  Enter the 8-digit code printed on your receipt or scratch card.
                </p>
              </div>

              <form onSubmit={handleVoucherRedeem} className="w-full md:w-auto flex-1 max-w-md">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                    placeholder="e.g. VK-882190"
                    className="flex-1 px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-base font-mono font-bold text-white placeholder-slate-500 uppercase tracking-wider focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-blue-600/30 shrink-0 cursor-pointer"
                  >
                    Connect
                  </button>
                </div>

                {/* Helper prompt with sample voucher */}
                {sampleUnusedVoucher && (
                  <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
                    <span>
                      Demo test code:{' '}
                      <button
                        type="button"
                        onClick={() => setVoucherInput(sampleUnusedVoucher.code)}
                        className="font-mono text-cyan-400 underline font-semibold hover:text-cyan-300"
                      >
                        {sampleUnusedVoucher.code} ({sampleUnusedVoucher.planName})
                      </button>
                    </span>
                    <span className="text-[10px] text-slate-500">Click to fill</span>
                  </div>
                )}

                {voucherError && (
                  <div className="mt-2 text-xs text-red-400 flex items-center space-x-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{voucherError}</span>
                  </div>
                )}
                {voucherSuccess && (
                  <div className="mt-2 text-xs text-emerald-400 flex items-center space-x-1.5">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>{voucherSuccess}</span>
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Pricing Plans Grid */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                  Instant Payment Pass
                </span>
                <h2 className="text-2xl font-black text-white">
                  Select an Internet Package
                </h2>
              </div>
              <p className="text-xs text-slate-400">
                Pay instantly via M-Pesa Mobile Money or Credit/Debit Card. No subscription, no contracts.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-6">
              {plans.map((plan) => {
                const durationLabel =
                  plan.durationMinutes < 60
                    ? `${plan.durationMinutes} Mins`
                    : plan.durationMinutes < 1440
                    ? `${plan.durationMinutes / 60} Hour${plan.durationMinutes / 60 > 1 ? 's' : ''}`
                    : `${plan.durationMinutes / 1440} Day${plan.durationMinutes / 1440 > 1 ? 's' : ''}`;

                return (
                  <div
                    key={plan.id}
                    className={`relative rounded-3xl bg-slate-900 border transition-all duration-200 flex flex-col justify-between overflow-hidden group hover:translate-y-[-2px] ${
                      plan.popular
                        ? 'border-blue-500 shadow-xl shadow-blue-500/10 bg-gradient-to-b from-slate-900 via-slate-900 to-blue-950/40'
                        : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {/* Top banner / badge */}
                    {plan.badge && (
                      <div className="absolute top-0 right-0">
                        <span
                          className={`inline-block px-3 py-1 rounded-bl-xl text-[10px] font-black uppercase tracking-wider ${
                            plan.popular
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {plan.badge}
                        </span>
                      </div>
                    )}

                    <div className="p-6 space-y-4">
                      <div>
                        <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                          {plan.name}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                          {plan.description}
                        </p>
                      </div>

                      {/* Price display */}
                      <div className="flex items-baseline space-x-1">
                        <span className="text-3xl font-black text-white font-mono tracking-tight">
                          ${plan.price.toFixed(2)}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">
                          / {durationLabel}
                        </span>
                      </div>

                      {/* Specifications */}
                      <div className="space-y-2.5 pt-3 border-t border-slate-800 text-xs text-slate-300">
                        <div className="flex items-center space-x-2">
                          <Zap className="w-4 h-4 text-cyan-400 shrink-0" />
                          <span>
                            Speed: <strong className="text-white">{plan.speedDownMbps} Mbps</strong> Down / {plan.speedUpMbps} Mbps Up
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-blue-400 shrink-0" />
                          <span>
                            Active Duration: <strong className="text-white">{durationLabel}</strong>
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>
                            Data Limit: <strong className="text-emerald-400">Unlimited (No Throttle)</strong>
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Smartphone className="w-4 h-4 text-indigo-400 shrink-0" />
                          <span>
                            Concurrent Devices: <strong className="text-white">{plan.deviceLimit} Device{plan.deviceLimit > 1 ? 's' : ''}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Purchase CTA */}
                    <div className="p-6 pt-0">
                      <button
                        onClick={() => setSelectedPlanForPayment(plan)}
                        className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                          plan.popular
                            ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                        }`}
                      >
                        <span>Buy Pass (${plan.price.toFixed(2)})</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Walled Garden & Emergency Free Sites */}
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-blue-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Walled Garden Whitelisted Sites
                </h4>
              </div>
              <span className="text-[11px] text-slate-400">Free browsing before login</span>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              You can access these sites right now without entering credentials or purchasing a pass:
            </p>
            <div className="flex flex-wrap gap-2">
              {config.walledGardenDomains.map((domain) => (
                <span
                  key={domain}
                  className="inline-flex items-center space-x-1 px-3 py-1 rounded-lg text-xs font-mono bg-slate-950 text-slate-300 border border-slate-800"
                >
                  <span>{domain}</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </span>
              ))}
            </div>
          </div>

          {/* Support & Terms footer */}
          <div className="border-t border-slate-800/80 pt-6 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <PhoneCall className="w-4 h-4 text-blue-400" />
              <span>
                Hotspot Support Desk: <strong className="text-white">{config.supportPhone}</strong> ({config.supportEmail})
              </span>
            </div>
            <p className="text-center sm:text-right text-[11px] text-slate-500 max-w-md">
              {config.termsNotice}
            </p>
          </div>
        </>
      )}

      {/* Payment Checkout Modal */}
      {selectedPlanForPayment && (
        <PaymentModal
          plan={selectedPlanForPayment}
          onClose={() => setSelectedPlanForPayment(null)}
          onSuccess={() => setSelectedPlanForPayment(null)}
        />
      )}
    </div>
  );
};
