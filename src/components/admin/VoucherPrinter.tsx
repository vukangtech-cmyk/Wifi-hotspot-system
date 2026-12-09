import React from 'react';
import { Voucher, HotspotConfig } from '../../types';
import { Wifi, Printer, X, QrCode } from 'lucide-react';

interface VoucherPrinterProps {
  vouchers: Voucher[];
  config: HotspotConfig;
  onClose: () => void;
}

export const VoucherPrinter: React.FC<VoucherPrinterProps> = ({ vouchers, config, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header bar */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Voucher Batch Printing Preview ({vouchers.length} Cards)
              </h3>
              <p className="text-xs text-slate-400">
                Ready for physical print and cut-out sales
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-blue-600/20"
            >
              <Printer className="w-4 h-4" />
              <span>Print Cards</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Cards Grid */}
        <div className="p-6 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {vouchers.map((voucher) => (
              <div
                key={voucher.code}
                className="bg-white text-slate-900 rounded-2xl p-4 border-2 border-dashed border-slate-300 shadow-md relative overflow-hidden flex flex-col justify-between"
              >
                {/* Decorative Notch */}
                <div className="absolute top-1/2 -left-3 w-6 h-6 bg-slate-900 rounded-full"></div>
                <div className="absolute top-1/2 -right-3 w-6 h-6 bg-slate-900 rounded-full"></div>

                <div>
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-2">
                    <div className="flex items-center space-x-1">
                      <Wifi className="w-4 h-4 text-blue-600" />
                      <span className="font-bold text-xs text-slate-900 tracking-tight">
                        {config.ssid}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
                      ${voucher.price.toFixed(2)}
                    </span>
                  </div>

                  <div className="text-center my-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      ACCESS VOUCHER PIN
                    </span>
                    <div className="font-mono text-lg font-black tracking-widest text-blue-700 bg-blue-50 py-1 px-2 rounded-lg border border-blue-200 mt-1 select-all">
                      {voucher.code}
                    </div>
                  </div>

                  <div className="text-[11px] space-y-1 text-slate-600 border-t border-slate-100 pt-2">
                    <div className="flex justify-between">
                      <span>Package:</span>
                      <strong>{voucher.planName}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Validity:</span>
                      <strong>
                        {voucher.durationMinutes >= 1440
                          ? `${voucher.durationMinutes / 1440} Days`
                          : `${voucher.durationMinutes / 60} Hours`}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-dashed border-slate-200 text-[9px] text-slate-400 text-center">
                  Connect to Wi-Fi "{config.ssid}", open browser & enter PIN. Support: {config.supportPhone}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
