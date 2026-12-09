import React, { useState, useEffect } from 'react';
import { useHotspot } from '../../context/HotspotContext';
import {
  Wifi,
  Clock,
  ArrowDownCircle,
  ArrowUpCircle,
  ShieldCheck,
  Smartphone,
  LogOut,
  RefreshCw,
  Zap,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { SpeedTestWidget } from './SpeedTestWidget';

export const ActiveSessionCard: React.FC = () => {
  const {
    activeSession,
    config,
    currentClient,
    disconnectCurrentClient,
    extendSession
  } = useHotspot();

  const [timeLeft, setTimeLeft] = useState<{
    hours: number;
    minutes: number;
    seconds: number;
    totalSeconds: number;
    isExpired: boolean;
  }>({ hours: 0, minutes: 0, seconds: 0, totalSeconds: 0, isExpired: false });

  const [showExtendMenu, setShowExtendMenu] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);

  useEffect(() => {
    if (!activeSession) return;

    const calculateTime = () => {
      const now = Date.now();
      const expires = new Date(activeSession.expiresAt).getTime();
      const diff = Math.max(0, Math.floor((expires - now) / 1000));

      if (diff <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, totalSeconds: 0, isExpired: true });
        return;
      }

      const hours = Math.floor(diff / 3600);
      const minutes = Math.floor((diff % 3600) / 60);
      const seconds = diff % 60;
      setTimeLeft({ hours, minutes, seconds, totalSeconds: diff, isExpired: false });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [activeSession?.expiresAt]);

  if (!activeSession) return null;

  return (
    <div className="space-y-6">
      {/* Top Hero Status Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 border border-blue-500/30 p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-inner">
              <Wifi className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-800/60 flex items-center">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 mr-1.5 animate-ping"></span>
                  Connected & Online
                </span>
                <span className="text-xs text-slate-400 font-mono">Wi-Fi 6</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                {activeSession.planName}
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => setShowExtendMenu(!showExtendMenu)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-md shadow-blue-600/30 flex items-center space-x-1.5"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Extend Time</span>
            </button>
            <button
              onClick={disconnectCurrentClient}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-red-500/20 hover:text-red-400 text-slate-300 transition-all border border-slate-700 flex items-center space-x-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Disconnect</span>
            </button>
          </div>
        </div>

        {/* Extension Dropdown Menu */}
        {showExtendMenu && (
          <div className="mb-6 p-4 bg-slate-950/90 rounded-2xl border border-blue-500/40 animate-in fade-in">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-300">Quick Time Top-Up:</span>
              <button
                onClick={() => setShowExtendMenu(false)}
                className="text-xs text-slate-500 hover:text-slate-300"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => {
                  extendSession(activeSession.id, 60);
                  setShowExtendMenu(false);
                }}
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-blue-600/30 border border-slate-700 text-center transition-all"
              >
                <div className="text-xs font-bold text-white">+1 Hour</div>
                <div className="text-[10px] text-slate-400">Add to session</div>
              </button>
              <button
                onClick={() => {
                  extendSession(activeSession.id, 180);
                  setShowExtendMenu(false);
                }}
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-blue-600/30 border border-slate-700 text-center transition-all"
              >
                <div className="text-xs font-bold text-white">+3 Hours</div>
                <div className="text-[10px] text-slate-400">Add to session</div>
              </button>
              <button
                onClick={() => {
                  extendSession(activeSession.id, 1440);
                  setShowExtendMenu(false);
                }}
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-blue-600/30 border border-slate-700 text-center transition-all"
              >
                <div className="text-xs font-bold text-white">+24 Hours</div>
                <div className="text-[10px] text-slate-400">Add to session</div>
              </button>
            </div>
          </div>
        )}

        {/* Live Countdown & Traffic stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Time Remaining */}
          <div className="bg-slate-950/70 rounded-2xl p-4 border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="flex items-center">
                <Clock className="w-3.5 h-3.5 mr-1 text-blue-400" />
                Remaining Time
              </span>
              <span className="font-mono text-[10px] text-slate-500">Live Ticker</span>
            </div>
            <div className="font-mono text-3xl font-extrabold text-white tracking-tight flex items-baseline space-x-1">
              <span>{String(timeLeft.hours).padStart(2, '0')}</span>
              <span className="text-slate-500">:</span>
              <span>{String(timeLeft.minutes).padStart(2, '0')}</span>
              <span className="text-slate-500">:</span>
              <span className="text-blue-400">{String(timeLeft.seconds).padStart(2, '0')}</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Expires at: {new Date(activeSession.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>

          {/* Download & Upload Traffic */}
          <div className="bg-slate-950/70 rounded-2xl p-4 border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="flex items-center">
                <ArrowDownCircle className="w-3.5 h-3.5 mr-1 text-cyan-400" />
                Data Consumption
              </span>
              <span className="font-mono text-[10px] text-emerald-400">Unmetered</span>
            </div>
            <div className="flex items-center space-x-4">
              <div>
                <div className="text-xs text-slate-400">Downloaded</div>
                <div className="text-lg font-bold font-mono text-cyan-300">
                  {activeSession.bytesDownMb > 1024
                    ? `${(activeSession.bytesDownMb / 1024).toFixed(2)} GB`
                    : `${activeSession.bytesDownMb.toFixed(1)} MB`}
                </div>
              </div>
              <div className="border-l border-slate-800 pl-4">
                <div className="text-xs text-slate-400">Uploaded</div>
                <div className="text-lg font-bold font-mono text-emerald-300">
                  {activeSession.bytesUpMb > 1024
                    ? `${(activeSession.bytesUpMb / 1024).toFixed(2)} GB`
                    : `${activeSession.bytesUpMb.toFixed(1)} MB`}
                </div>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Allocated bandwidth: {activeSession.speedDownMbps} Mbps Down / {activeSession.speedUpMbps} Mbps Up
            </p>
          </div>

          {/* Device Telemetry */}
          <div className="bg-slate-950/70 rounded-2xl p-4 border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="flex items-center">
                <Smartphone className="w-3.5 h-3.5 mr-1 text-indigo-400" />
                Device Binding
              </span>
              <span className="text-[10px] font-mono text-emerald-400">DHCP Bound</span>
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">IP Address:</span>
                <span className="font-mono text-slate-200">{activeSession.ipAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">MAC Address:</span>
                <span className="font-mono text-slate-200">{activeSession.macAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Signal RSSI:</span>
                <span className="font-mono text-slate-200">{currentClient.signalStrengthDbm} dBm (Good)</span>
              </div>
            </div>
            <div className="mt-2 text-right">
              <button
                onClick={() => setShowReceipt(!showReceipt)}
                className="text-[11px] text-blue-400 hover:text-blue-300 underline"
              >
                {showReceipt ? 'Hide Receipt' : 'View Access Pass'}
              </button>
            </div>
          </div>
        </div>

        {/* Printable Access Pass Modal/Section */}
        {showReceipt && (
          <div className="mt-6 p-5 rounded-2xl bg-white text-slate-900 shadow-xl border border-slate-200 animate-in fade-in">
            <div className="flex justify-between items-start border-b border-slate-200 pb-3 mb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">{config.venueName}</h3>
                <p className="text-xs text-slate-500">Wi-Fi Hotspot Access Receipt</p>
              </div>
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-800">
                PAID & ACTIVE
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono text-slate-700">
              <div><strong>Network SSID:</strong> {config.ssid}</div>
              <div><strong>Plan:</strong> {activeSession.planName}</div>
              <div><strong>Client IP:</strong> {activeSession.ipAddress}</div>
              <div><strong>Client MAC:</strong> {activeSession.macAddress}</div>
              <div><strong>Authorized At:</strong> {new Date(activeSession.connectedAt).toLocaleString()}</div>
              <div><strong>Expires At:</strong> {new Date(activeSession.expiresAt).toLocaleString()}</div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500">
              <span>Customer Help: {config.supportPhone}</span>
              <button
                onClick={() => window.print()}
                className="px-3 py-1 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800"
              >
                Print Voucher
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Speed Test Tool */}
      <SpeedTestWidget
        maxDownMbps={activeSession.speedDownMbps}
        maxUpMbps={activeSession.speedUpMbps}
      />
    </div>
  );
};
