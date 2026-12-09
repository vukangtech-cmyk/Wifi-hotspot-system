import React from 'react';
import { useHotspot } from '../context/HotspotContext';
import { Wifi, ShieldCheck, Activity, Users, Settings, Smartphone, ArrowRightLeft } from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    config,
    activeView,
    setActiveView,
    activeSession,
    sessions,
    transactions,
    currentClient
  } = useHotspot();

  const activeClientsCount = sessions.filter((s) => s.status === 'active').length;
  const todayRevenue = transactions
    .filter((t) => t.status === 'completed')
    .reduce((acc, t) => acc + t.amount, 0);

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & SSID details */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-bold">
              <Wifi className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-white text-base tracking-tight">{config.venueName}</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-900/60 text-blue-300 border border-blue-700/50">
                  {config.ssid}
                </span>
              </div>
              <div className="flex items-center text-xs text-slate-400 space-x-2">
                <span className="flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1 animate-ping"></span>
                  Online
                </span>
                <span>•</span>
                <span>GW: {config.gatewayIp}</span>
                <span>•</span>
                <span className="hidden sm:inline">Client MAC: {currentClient.macAddress}</span>
              </div>
            </div>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center space-x-3">
            <div className="bg-slate-950/80 p-1 rounded-xl border border-slate-800 flex items-center space-x-1 shadow-inner">
              <button
                onClick={() => setActiveView('portal')}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeView === 'portal'
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Captive Portal</span>
                {activeSession && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 ml-1"></span>
                )}
              </button>

              <button
                onClick={() => setActiveView('admin')}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeView === 'admin'
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Console</span>
                <span className="px-1.5 py-0.2 rounded-full bg-slate-800 text-[10px] text-cyan-400 font-mono">
                  {activeClientsCount} live
                </span>
              </button>
            </div>

            {/* Quick status pill */}
            <div className="hidden lg:flex items-center space-x-2 text-xs bg-slate-800/60 border border-slate-700/60 px-3 py-1.5 rounded-lg text-slate-300">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>Revenue: <strong className="text-white">${todayRevenue.toFixed(2)}</strong></span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
