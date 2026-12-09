import React, { useState } from 'react';
import { useHotspot } from '../../context/HotspotContext';
import { HotspotPlan } from '../../types';
import { VoucherPrinter } from './VoucherPrinter';
import {
  Users,
  Activity,
  DollarSign,
  Ticket,
  Server,
  Settings,
  Plus,
  Trash2,
  Clock,
  Zap,
  Printer,
  Copy,
  Check,
  Search,
  Filter,
  Download,
  AlertTriangle,
  RotateCcw,
  Shield,
  Layers,
  ArrowUpDown,
  Smartphone,
  CheckCircle2,
  Radio
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    config,
    updateConfig,
    plans,
    addPlan,
    updatePlan,
    deletePlan,
    vouchers,
    generateVouchers,
    deleteVoucher,
    sessions,
    disconnectSession,
    extendSession,
    throttleSession,
    transactions,
    resetAllData
  } = useHotspot();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'vouchers' | 'sessions' | 'transactions' | 'plans' | 'gateway' | 'settings'
  >('overview');

  // Generator modal state
  const [showGenModal, setShowGenModal] = useState(false);
  const [genCount, setGenCount] = useState(10);
  const [genPlanId, setGenPlanId] = useState(plans[0]?.id || '');
  const [genPrefix, setGenPrefix] = useState('VK');

  // Print state
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Voucher filters & search
  const [voucherSearch, setVoucherSearch] = useState('');
  const [voucherFilter, setVoucherFilter] = useState<'all' | 'unused' | 'active'>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // New plan form state
  const [showNewPlanModal, setShowNewPlanModal] = useState(false);
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanPrice, setNewPlanPrice] = useState(3.0);
  const [newPlanDuration, setNewPlanDuration] = useState(120); // 2 hours
  const [newPlanSpeedDown, setNewPlanSpeedDown] = useState(20);
  const [newPlanSpeedUp, setNewPlanSpeedUp] = useState(10);
  const [newPlanBadge, setNewPlanBadge] = useState('Standard');

  // Transaction filter
  const [txSearch, setTxSearch] = useState('');

  // Metrics
  const activeSessionsCount = sessions.filter((s) => s.status === 'active').length;
  const totalRevenue = transactions
    .filter((t) => t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);
  const unusedVouchersCount = vouchers.filter((v) => v.status === 'unused').length;
  const totalTrafficGb = +(
    sessions.reduce((acc, s) => acc + s.bytesDownMb + s.bytesUpMb, 0) / 1024
  ).toFixed(2);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleGenerateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    generateVouchers(Number(genCount), genPlanId, genPrefix);
    setShowGenModal(false);
  };

  const handleCreatePlanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPlan: HotspotPlan = {
      id: `plan_${Date.now()}`,
      name: newPlanName,
      badge: newPlanBadge,
      description: `${newPlanDuration} mins internet access with ${newPlanSpeedDown} Mbps speed limit.`,
      price: Number(newPlanPrice),
      currency: 'USD',
      durationMinutes: Number(newPlanDuration),
      speedDownMbps: Number(newPlanSpeedDown),
      speedUpMbps: Number(newPlanSpeedUp),
      dataLimitMb: null,
      deviceLimit: 1
    };
    addPlan(newPlan);
    setShowNewPlanModal(false);
    setNewPlanName('');
  };

  const exportTransactionsCsv = () => {
    const headers = ['ID,Reference,Method,Amount,Currency,Account/Phone,Plan,Status,Timestamp,MAC\n'];
    const rows = transactions.map((t) =>
      `"${t.id}","${t.reference}","${t.method}",${t.amount},"${t.currency}","${t.accountPhone}","${t.planName}","${t.status}","${t.timestamp}","${t.macAddress}"\n`
    );
    const blob = new Blob([...headers, ...rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hotspot_transactions_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredVouchers = vouchers.filter((v) => {
    const matchesSearch =
      v.code.toLowerCase().includes(voucherSearch.toLowerCase()) ||
      v.planName.toLowerCase().includes(voucherSearch.toLowerCase());
    const matchesFilter = voucherFilter === 'all' || v.status === voucherFilter;
    return matchesSearch && matchesFilter;
  });

  const filteredTransactions = transactions.filter((t) => {
    return (
      t.reference.toLowerCase().includes(txSearch.toLowerCase()) ||
      t.accountPhone.toLowerCase().includes(txSearch.toLowerCase()) ||
      t.planName.toLowerCase().includes(txSearch.toLowerCase())
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* RouterOS Hardware Gateway Status Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-white text-sm">{config.routerOsModel}</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                RADIUS Synced
              </span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-slate-400 mt-0.5">
              <span>Gateway: <strong className="text-slate-300 font-mono">{config.gatewayIp}</strong></span>
              <span>•</span>
              <span>CPU: <strong className="text-slate-300 font-mono">14%</strong></span>
              <span>•</span>
              <span>RAM: <strong className="text-slate-300 font-mono">28%</strong></span>
              <span>•</span>
              <span>Uptime: <strong className="text-slate-300">14d 8h</strong></span>
            </div>
          </div>
        </div>

        {/* Quick Tabs Bar */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          {[
            { id: 'overview', label: 'Overview', icon: Activity },
            { id: 'vouchers', label: `Vouchers (${unusedVouchersCount})`, icon: Ticket },
            { id: 'sessions', label: `Clients (${activeSessionsCount})`, icon: Users },
            { id: 'transactions', label: 'Payments', icon: DollarSign },
            { id: 'plans', label: 'Plans', icon: Layers },
            { id: 'gateway', label: 'Gateway', icon: Server },
            { id: 'settings', label: 'Settings', icon: Settings }
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Active Connected Clients</span>
                <Users className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-3xl font-black text-white font-mono">{activeSessionsCount}</div>
              <div className="text-[11px] text-emerald-400 mt-1 flex items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1 animate-ping"></span>
                Real-time DHCP leases
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Gross Revenue</span>
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-3xl font-black text-white font-mono">${totalRevenue.toFixed(2)}</div>
              <div className="text-[11px] text-slate-400 mt-1">
                {transactions.length} total transactions recorded
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Available Vouchers</span>
                <Ticket className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-3xl font-black text-white font-mono">{unusedVouchersCount}</div>
              <div className="text-[11px] text-slate-400 mt-1">
                {vouchers.length} total generated in stock
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Total Network Traffic</span>
                <Activity className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-3xl font-black text-white font-mono">{totalTrafficGb} GB</div>
              <div className="text-[11px] text-cyan-400 mt-1">
                High-speed throughput online
              </div>
            </div>
          </div>

          {/* Real-time Simulated Bandwidth Waveform & Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Live Bandwidth Utilization</h3>
                  <p className="text-xs text-slate-400">Total aggregate download and upload throughput</p>
                </div>
                <div className="flex items-center space-x-3 text-xs font-mono">
                  <span className="flex items-center text-cyan-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 mr-1.5"></span>
                    Down: 86.4 Mbps
                  </span>
                  <span className="flex items-center text-emerald-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 mr-1.5"></span>
                    Up: 34.2 Mbps
                  </span>
                </div>
              </div>

              {/* Simulated Waveform Bars */}
              <div className="h-44 bg-slate-950 rounded-2xl border border-slate-800/80 p-4 flex items-end space-x-1.5 overflow-hidden">
                {Array.from({ length: 32 }).map((_, i) => {
                  const downHeight = Math.floor(20 + Math.sin(i * 0.4) * 25 + Math.random() * 20);
                  const upHeight = Math.floor(10 + Math.cos(i * 0.3) * 15 + Math.random() * 10);
                  return (
                    <div key={i} className="flex-1 flex flex-col justify-end space-y-1 h-full">
                      <div
                        style={{ height: `${downHeight}%` }}
                        className="w-full bg-cyan-500/80 rounded-t-sm transition-all duration-300"
                      ></div>
                      <div
                        style={{ height: `${upHeight}%` }}
                        className="w-full bg-emerald-500/70 rounded-t-sm transition-all duration-300"
                      ></div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-800 pt-3">
                <span>Interface: ether1-WAN (Fiber SFP+)</span>
                <span>Active RADIUS Accounting interval: 60s</span>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-white mb-1">Operator Actions</h3>
                <p className="text-xs text-slate-400 mb-4">Fast hotspot administrative tasks</p>

                <div className="space-y-2.5">
                  <button
                    onClick={() => {
                      setActiveTab('vouchers');
                      setShowGenModal(true);
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-md shadow-blue-600/20"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Generate New Vouchers</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('vouchers');
                      setShowPrintModal(true);
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-blue-400" />
                    <span>Print Voucher Batch Cards</span>
                  </button>

                  <button
                    onClick={exportTransactionsCsv}
                    className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-emerald-400" />
                    <span>Download CSV Financial Audit</span>
                  </button>
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 text-xs space-y-1 text-slate-400">
                <div className="text-white font-semibold flex items-center">
                  <Radio className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                  Access Points Active: 4 APs
                </div>
                <div>Coverage: Lobby, Cafe, Terrace, Co-Work</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VOUCHERS */}
      {activeTab === 'vouchers' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-4 rounded-3xl border border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                <input
                  type="text"
                  value={voucherSearch}
                  onChange={(e) => setVoucherSearch(e.target.value)}
                  placeholder="Search voucher PIN or plan..."
                  className="pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                {(['all', 'unused', 'active'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setVoucherFilter(filter)}
                    className={`px-2.5 py-1 rounded-lg capitalize font-semibold transition-all ${
                      voucherFilter === filter
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowPrintModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center space-x-1.5 transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4 text-blue-400" />
                <span>Print Cards View</span>
              </button>
              <button
                onClick={() => setShowGenModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white flex items-center space-x-1.5 transition-all cursor-pointer shadow-md shadow-blue-600/30"
              >
                <Plus className="w-4 h-4" />
                <span>Generate Batch</span>
              </button>
            </div>
          </div>

          {/* Vouchers Table */}
          <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 uppercase font-mono tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-4">Voucher PIN</th>
                    <th className="px-6 py-4">Plan Package</th>
                    <th className="px-6 py-4">Validity</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Created</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 font-medium">
                  {filteredVouchers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                        No vouchers match your filter. Click "Generate Batch" to create some.
                      </td>
                    </tr>
                  ) : (
                    filteredVouchers.map((voucher) => (
                      <tr key={voucher.code} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2 font-mono font-bold text-white text-sm">
                            <span>{voucher.code}</span>
                            <button
                              onClick={() => handleCopy(voucher.code)}
                              className="text-slate-500 hover:text-cyan-400 p-1"
                              title="Copy code"
                            >
                              {copiedCode === voucher.code ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-200">{voucher.planName}</td>
                        <td className="px-6 py-4 text-slate-300">
                          {voucher.durationMinutes >= 1440
                            ? `${voucher.durationMinutes / 1440} Day(s)`
                            : `${voucher.durationMinutes / 60} Hour(s)`}
                        </td>
                        <td className="px-6 py-4 text-white font-mono font-bold">
                          ${voucher.price.toFixed(2)}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              voucher.status === 'unused'
                                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                : voucher.status === 'active'
                                ? 'bg-blue-950 text-blue-400 border border-blue-800'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {voucher.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-400">
                          {new Date(voucher.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => deleteVoucher(voucher.code)}
                            className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
                            title="Delete voucher"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ACTIVE CLIENT SESSIONS */}
      {activeTab === 'sessions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-slate-900 p-4 rounded-3xl border border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white">Active RADIUS / DHCP Sessions</h3>
              <p className="text-xs text-slate-400">
                Connected client terminals with live traffic consumption and lease timers
              </p>
            </div>
            <span className="px-3 py-1 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-full text-xs font-bold font-mono">
              {activeSessionsCount} Online
            </span>
          </div>

          <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 uppercase font-mono tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-4">Device Hostname</th>
                    <th className="px-6 py-4">IP & MAC Address</th>
                    <th className="px-6 py-4">Plan & Bandwidth</th>
                    <th className="px-6 py-4">Usage (Down/Up)</th>
                    <th className="px-6 py-4">Remaining</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Session Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 font-medium">
                  {sessions.map((sess) => {
                    const remainingMins = Math.max(
                      0,
                      Math.floor((new Date(sess.expiresAt).getTime() - Date.now()) / 60000)
                    );
                    return (
                      <tr key={sess.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-white">{sess.hostname}</div>
                          <div className="text-[10px] text-slate-500 font-mono">RSSI: {sess.signalStrengthDbm} dBm</div>
                        </td>
                        <td className="px-6 py-4 font-mono text-slate-300">
                          <div>{sess.ipAddress}</div>
                          <div className="text-[10px] text-slate-500">{sess.macAddress}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-white font-semibold">{sess.planName}</div>
                          <div className="text-[10px] text-cyan-400 font-mono">
                            {sess.speedDownMbps}M / {sess.speedUpMbps}M limit
                          </div>
                        </td>
                        <td className="px-6 py-4 font-mono">
                          <span className="text-cyan-300">{sess.bytesDownMb.toFixed(1)} MB</span>
                          <span className="text-slate-500 mx-1">/</span>
                          <span className="text-emerald-300">{sess.bytesUpMb.toFixed(1)} MB</span>
                        </td>
                        <td className="px-6 py-4 text-slate-300 font-mono">
                          {sess.status === 'active' ? (
                            remainingMins > 60 ? (
                              `${Math.floor(remainingMins / 60)}h ${remainingMins % 60}m`
                            ) : (
                              `${remainingMins} mins`
                            )
                          ) : (
                            'Expired'
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              sess.status === 'active'
                                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                : 'bg-red-950 text-red-400 border border-red-800'
                            }`}
                          >
                            {sess.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-1">
                          {sess.status === 'active' && (
                            <>
                              <button
                                onClick={() => extendSession(sess.id, 60)}
                                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-400 font-semibold text-[10px] border border-slate-700"
                                title="Add 1 Hour"
                              >
                                +1h
                              </button>
                              <button
                                onClick={() => throttleSession(sess.id, 2, 1)}
                                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 font-semibold text-[10px] border border-slate-700"
                                title="Throttle to 2Mbps"
                              >
                                Throttle
                              </button>
                              <button
                                onClick={() => disconnectSession(sess.id)}
                                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-red-500/20 text-red-400 font-semibold text-[10px] border border-slate-700"
                                title="Kick client off network"
                              >
                                Kick
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: BILLING & TRANSACTIONS */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-4 rounded-3xl border border-slate-800">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                value={txSearch}
                onChange={(e) => setTxSearch(e.target.value)}
                placeholder="Search reference, phone, or plan..."
                className="pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              onClick={exportTransactionsCsv}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center space-x-1.5 transition-all cursor-pointer shadow-md shadow-emerald-600/30"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV Statement</span>
            </button>
          </div>

          <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 uppercase font-mono tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-4">Payment Ref</th>
                    <th className="px-6 py-4">Method</th>
                    <th className="px-6 py-4">Phone / Account</th>
                    <th className="px-6 py-4">Plan</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 font-medium">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-white">{tx.reference}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-800 text-slate-300">
                          {tx.method}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-300 font-mono">{tx.accountPhone}</td>
                      <td className="px-6 py-4 text-white">{tx.planName}</td>
                      <td className="px-6 py-4 font-mono font-bold text-emerald-400">
                        ${tx.amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-950 text-emerald-400 border border-emerald-800">
                          {tx.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-400">
                        {new Date(tx.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PLANS & PRICING */}
      {activeTab === 'plans' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-slate-900 p-4 rounded-3xl border border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white">Hotspot Internet Packages</h3>
              <p className="text-xs text-slate-400">
                Define speeds, prices, and session durations offered on the captive portal
              </p>
            </div>
            <button
              onClick={() => setShowNewPlanModal(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white flex items-center space-x-1.5 transition-all cursor-pointer shadow-md shadow-blue-600/30"
            >
              <Plus className="w-4 h-4" />
              <span>Add Package</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-900/40 text-blue-300 border border-blue-800/50">
                      {plan.badge || 'Standard'}
                    </span>
                    <button
                      onClick={() => deletePlan(plan.id)}
                      className="text-slate-500 hover:text-red-400 p-1"
                      title="Delete plan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h4 className="text-lg font-bold text-white">{plan.name}</h4>
                  <div className="text-2xl font-black text-white font-mono my-2">
                    ${plan.price.toFixed(2)}
                  </div>
                  <div className="space-y-1 text-xs text-slate-300 border-t border-slate-800 pt-3">
                    <div>Speed: <strong>{plan.speedDownMbps} Mbps Down / {plan.speedUpMbps} Mbps Up</strong></div>
                    <div>
                      Duration:{' '}
                      <strong>
                        {plan.durationMinutes >= 1440
                          ? `${plan.durationMinutes / 1440} Days`
                          : `${plan.durationMinutes / 60} Hours`}
                      </strong>
                    </div>
                    <div>Devices: <strong>{plan.deviceLimit}</strong></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: ROUTER & GATEWAY SETTINGS */}
      {activeTab === 'gateway' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white">Network & RouterOS Integration</h3>
            <p className="text-xs text-slate-400">
              Configure MikroTik, pfSense, or UniFi RADIUS server synchronization
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Gateway IP Address
              </label>
              <input
                type="text"
                value={config.gatewayIp}
                onChange={(e) => updateConfig({ gatewayIp: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Router Hardware Profile
              </label>
              <input
                type="text"
                value={config.routerOsModel}
                onChange={(e) => updateConfig({ routerOsModel: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">
              Walled Garden Domains (Bypass Authentication)
            </h4>
            <p className="text-xs text-slate-400 mb-3">
              Comma-separated domains accessible to guests prior to purchase:
            </p>
            <input
              type="text"
              value={config.walledGardenDomains.join(', ')}
              onChange={(e) =>
                updateConfig({
                  walledGardenDomains: e.target.value.split(',').map((s) => s.trim())
                })
              }
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
            />
          </div>
        </div>
      )}

      {/* TAB 7: GENERAL SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white">Captive Portal Branding & Preferences</h3>
            <p className="text-xs text-slate-400">
              Configure Wi-Fi SSID name, customer support phone, and free trial features
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Venue Name
              </label>
              <input
                type="text"
                value={config.venueName}
                onChange={(e) => updateConfig({ venueName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Wi-Fi Network SSID
              </label>
              <input
                type="text"
                value={config.ssid}
                onChange={(e) => updateConfig({ ssid: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Support Helpline Phone
              </label>
              <input
                type="text"
                value={config.supportPhone}
                onChange={(e) => updateConfig({ supportPhone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Support Email
              </label>
              <input
                type="text"
                value={config.supportEmail}
                onChange={(e) => updateConfig({ supportEmail: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 space-y-3">
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="allowFreeTrial"
                checked={config.allowFreeTrial}
                onChange={(e) => updateConfig({ allowFreeTrial: e.target.checked })}
                className="rounded text-blue-600 focus:ring-0"
              />
              <label htmlFor="allowFreeTrial" className="text-xs font-semibold text-white">
                Enable Free Trial Access (1-click pass for guests)
              </label>
            </div>
            {config.allowFreeTrial && (
              <div className="grid grid-cols-2 gap-4 max-w-sm">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Free Trial Minutes
                  </label>
                  <input
                    type="number"
                    value={config.freeTrialMinutes}
                    onChange={(e) => updateConfig({ freeTrialMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Speed Limit (Mbps)
                  </label>
                  <input
                    type="number"
                    value={config.freeTrialSpeedMbps}
                    onChange={(e) => updateConfig({ freeTrialSpeedMbps: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-slate-800 pt-6 flex justify-between items-center">
            <span className="text-xs text-slate-500">
              Restore default demo sample configuration:
            </span>
            <button
              onClick={resetAllData}
              className="px-3 py-1.5 bg-red-950/60 hover:bg-red-900/60 text-red-300 border border-red-800/80 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Reset to Factory Seed Data
            </button>
          </div>
        </div>
      )}

      {/* Batch Voucher Generator Modal */}
      {showGenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Generate Voucher Code Batch</h3>
            <form onSubmit={handleGenerateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Select Internet Plan
                </label>
                <select
                  value={genPlanId}
                  onChange={(e) => setGenPlanId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} - ${p.price.toFixed(2)} ({p.speedDownMbps} Mbps)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Quantity of Cards
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={genCount}
                    onChange={(e) => setGenCount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Code Prefix
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={genPrefix}
                    onChange={(e) => setGenPrefix(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono uppercase"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowGenModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold"
                >
                  Generate {genCount} Cards
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Plan Modal */}
      {showNewPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Create Custom Internet Plan</h3>
            <form onSubmit={handleCreatePlanSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Plan Name</label>
                <input
                  type="text"
                  value={newPlanName}
                  onChange={(e) => setNewPlanName(e.target.value)}
                  placeholder="e.g. 2-Hour Gaming Pass"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newPlanPrice}
                    onChange={(e) => setNewPlanPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Duration (Mins)</label>
                  <input
                    type="number"
                    value={newPlanDuration}
                    onChange={(e) => setNewPlanDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Speed Down (Mbps)</label>
                  <input
                    type="number"
                    value={newPlanSpeedDown}
                    onChange={(e) => setNewPlanSpeedDown(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Speed Up (Mbps)</label>
                  <input
                    type="number"
                    value={newPlanSpeedUp}
                    onChange={(e) => setNewPlanSpeedUp(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowNewPlanModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold"
                >
                  Save Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Voucher Printer Modal */}
      {showPrintModal && (
        <VoucherPrinter
          vouchers={vouchers}
          config={config}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </div>
  );
};
