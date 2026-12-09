import React from 'react';
import { HotspotProvider, useHotspot } from './context/HotspotContext';
import { Navbar } from './components/Navbar';
import { PortalView } from './components/portal/PortalView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { Wifi, ShieldCheck, Heart } from 'lucide-react';

const AppContent: React.FC = () => {
  const { activeView } = useHotspot();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      <Navbar />

      <main className="flex-1 pb-16">
        {activeView === 'portal' ? <PortalView /> : <AdminDashboard />}
      </main>

      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <Wifi className="w-4 h-4 text-blue-500" />
            <span className="font-semibold text-slate-400">Wi-Fi Hotspot & Billing Network OS</span>
            <span>•</span>
            <span>v2.4 LTS</span>
          </div>
          <div className="flex items-center space-x-1 text-slate-500">
            <span>Production Captive Portal & Billing Controller</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <HotspotProvider>
      <AppContent />
    </HotspotProvider>
  );
};

export default App;
