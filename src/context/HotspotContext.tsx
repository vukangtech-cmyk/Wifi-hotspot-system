import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  HotspotConfig,
  HotspotPlan,
  PaymentMethod,
  PaymentTransaction,
  UserSession,
  Voucher
} from '../types';
import {
  initialConfig,
  initialPlans,
  initialSessions,
  initialTransactions,
  initialVouchers
} from '../data/initialData';

interface HotspotContextType {
  config: HotspotConfig;
  updateConfig: (newConfig: Partial<HotspotConfig>) => void;
  plans: HotspotPlan[];
  addPlan: (plan: HotspotPlan) => void;
  updatePlan: (plan: HotspotPlan) => void;
  deletePlan: (id: string) => void;
  vouchers: Voucher[];
  generateVouchers: (count: number, planId: string, customPrefix?: string) => Voucher[];
  redeemVoucher: (code: string) => { success: boolean; message: string };
  deleteVoucher: (code: string) => void;
  sessions: UserSession[];
  disconnectSession: (sessionId: string) => void;
  extendSession: (sessionId: string, additionalMinutes: number) => void;
  throttleSession: (sessionId: string, speedDown: number, speedUp: number) => void;
  transactions: PaymentTransaction[];
  currentClient: {
    macAddress: string;
    ipAddress: string;
    hostname: string;
    deviceType: 'ios' | 'android' | 'laptop' | 'other';
    signalStrengthDbm: number;
  };
  activeSession: UserSession | null;
  connectFreeTrial: () => { success: boolean; message: string };
  processPaymentAndConnect: (
    plan: HotspotPlan,
    method: PaymentMethod,
    accountIdentifier: string
  ) => Promise<{ success: boolean; reference: string; message: string }>;
  disconnectCurrentClient: () => void;
  activeView: 'portal' | 'admin';
  setActiveView: (view: 'portal' | 'admin') => void;
  selectedAdminTab: string;
  setSelectedAdminTab: (tab: string) => void;
  resetAllData: () => void;
}

const HotspotContext = createContext<HotspotContextType | undefined>(undefined);

const LOCAL_STORAGE_PREFIX = 'wifi_hotspot_';

export const HotspotProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Mock current device client info
  const [currentClient] = useState(() => {
    const savedClient = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}client`);
    if (savedClient) {
      try {
        return JSON.parse(savedClient);
      } catch (e) {
        // ignore
      }
    }
    const defaultClient = {
      macAddress: 'BC:D0:74:9F:88:E2',
      ipAddress: '192.168.88.140',
      hostname: 'Guest-iPhone-16',
      deviceType: 'ios' as const,
      signalStrengthDbm: -52
    };
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}client`, JSON.stringify(defaultClient));
    return defaultClient;
  });

  const [config, setConfig] = useState<HotspotConfig>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}config`);
    return saved ? JSON.parse(saved) : initialConfig;
  });

  const [plans, setPlans] = useState<HotspotPlan[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}plans`);
    return saved ? JSON.parse(saved) : initialPlans;
  });

  const [vouchers, setVouchers] = useState<Voucher[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}vouchers`);
    return saved ? JSON.parse(saved) : initialVouchers;
  });

  const [sessions, setSessions] = useState<UserSession[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}sessions`);
    return saved ? JSON.parse(saved) : initialSessions;
  });

  const [transactions, setTransactions] = useState<PaymentTransaction[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}transactions`);
    return saved ? JSON.parse(saved) : initialTransactions;
  });

  const [activeView, setActiveView] = useState<'portal' | 'admin'>('portal');
  const [selectedAdminTab, setSelectedAdminTab] = useState<string>('overview');

  // Save changes to LocalStorage
  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}config`, JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}plans`, JSON.stringify(plans));
  }, [plans]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}vouchers`, JSON.stringify(vouchers));
  }, [vouchers]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}sessions`, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}transactions`, JSON.stringify(transactions));
  }, [transactions]);

  // Current client session status
  const activeSession = sessions.find(
    (s) => s.macAddress.toLowerCase() === currentClient.macAddress.toLowerCase() && s.status === 'active'
  ) || null;

  // Increment simulated session data bytes periodically for active sessions
  useEffect(() => {
    const interval = setInterval(() => {
      setSessions((prevSessions) =>
        prevSessions.map((sess) => {
          if (sess.status !== 'active') return sess;
          const expiresTime = new Date(sess.expiresAt).getTime();
          if (Date.now() >= expiresTime) {
            return { ...sess, status: 'expired' };
          }
          // add 0.2MB to 1.5MB simulated usage
          const downInc = +(Math.random() * 0.8 + 0.1).toFixed(2);
          const upInc = +(Math.random() * 0.2 + 0.02).toFixed(2);
          return {
            ...sess,
            bytesDownMb: +(sess.bytesDownMb + downInc).toFixed(2),
            bytesUpMb: +(sess.bytesUpMb + upInc).toFixed(2)
          };
        })
      );
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const updateConfig = (newConfig: Partial<HotspotConfig>) => {
    setConfig((prev) => ({ ...prev, ...newConfig }));
  };

  const addPlan = (plan: HotspotPlan) => {
    setPlans((prev) => [...prev, plan]);
  };

  const updatePlan = (updated: HotspotPlan) => {
    setPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const deletePlan = (id: string) => {
    setPlans((prev) => prev.filter((p) => p.id !== id));
  };

  const generateVouchers = (count: number, planId: string, customPrefix = 'VK') => {
    const plan = plans.find((p) => p.id === planId);
    if (!plan) return [];

    const newVouchers: Voucher[] = [];
    for (let i = 0; i < count; i++) {
      const randomDigits = Math.floor(100000 + Math.random() * 900000);
      const code = `${customPrefix.toUpperCase()}-${randomDigits}`;
      newVouchers.push({
        code,
        planId: plan.id,
        planName: plan.name,
        durationMinutes: plan.durationMinutes,
        price: plan.price,
        currency: plan.currency,
        createdAt: new Date().toISOString(),
        status: 'unused'
      });
    }

    setVouchers((prev) => [...newVouchers, ...prev]);
    return newVouchers;
  };

  const deleteVoucher = (code: string) => {
    setVouchers((prev) => prev.filter((v) => v.code !== code));
  };

  const redeemVoucher = (inputCode: string) => {
    const cleanCode = inputCode.trim().toUpperCase();
    const voucher = vouchers.find(
      (v) => v.code.toUpperCase() === cleanCode && v.status === 'unused'
    );

    if (!voucher) {
      return { success: false, message: 'Invalid or already used voucher PIN. Please verify code.' };
    }

    const plan = plans.find((p) => p.id === voucher.planId) || {
      speedDownMbps: 20,
      speedUpMbps: 10
    };

    // Mark voucher used
    const nowIso = new Date().toISOString();
    setVouchers((prev) =>
      prev.map((v) =>
        v.code.toUpperCase() === cleanCode
          ? {
              ...v,
              status: 'active',
              usedAt: nowIso,
              usedByMac: currentClient.macAddress
            }
          : v
      )
    );

    // Create session
    const expiresAt = new Date(Date.now() + voucher.durationMinutes * 60000).toISOString();
    const newSession: UserSession = {
      id: `sess_${Date.now()}`,
      macAddress: currentClient.macAddress,
      ipAddress: currentClient.ipAddress,
      hostname: currentClient.hostname,
      deviceType: currentClient.deviceType,
      planId: voucher.planId,
      planName: voucher.planName,
      speedDownMbps: plan.speedDownMbps,
      speedUpMbps: plan.speedUpMbps,
      connectedAt: nowIso,
      expiresAt,
      bytesDownMb: 0.1,
      bytesUpMb: 0.05,
      signalStrengthDbm: currentClient.signalStrengthDbm,
      status: 'active'
    };

    // Remove any existing active session for this client and replace
    setSessions((prev) => [
      newSession,
      ...prev.filter((s) => s.macAddress.toLowerCase() !== currentClient.macAddress.toLowerCase())
    ]);

    // Record transaction
    const newTx: PaymentTransaction = {
      id: `tx_${Date.now()}`,
      reference: `VCH-${voucher.code}`,
      method: 'voucher',
      amount: voucher.price,
      currency: voucher.currency,
      accountPhone: `Voucher PIN: ${voucher.code}`,
      planId: voucher.planId,
      planName: voucher.planName,
      status: 'completed',
      timestamp: nowIso,
      macAddress: currentClient.macAddress
    };
    setTransactions((prev) => [newTx, ...prev]);

    return { success: true, message: `Access granted! Activated ${voucher.planName}.` };
  };

  const connectFreeTrial = () => {
    if (!config.allowFreeTrial) {
      return { success: false, message: 'Free trial is currently disabled by network administrator.' };
    }

    const nowIso = new Date().toISOString();
    const expiresAt = new Date(Date.now() + config.freeTrialMinutes * 60000).toISOString();

    const newSession: UserSession = {
      id: `sess_free_${Date.now()}`,
      macAddress: currentClient.macAddress,
      ipAddress: currentClient.ipAddress,
      hostname: currentClient.hostname,
      deviceType: currentClient.deviceType,
      planId: 'free_trial',
      planName: `${config.freeTrialMinutes}-Min Free Trial`,
      speedDownMbps: config.freeTrialSpeedMbps,
      speedUpMbps: Math.max(1, Math.floor(config.freeTrialSpeedMbps / 2)),
      connectedAt: nowIso,
      expiresAt,
      bytesDownMb: 0.05,
      bytesUpMb: 0.02,
      signalStrengthDbm: currentClient.signalStrengthDbm,
      status: 'active'
    };

    setSessions((prev) => [
      newSession,
      ...prev.filter((s) => s.macAddress.toLowerCase() !== currentClient.macAddress.toLowerCase())
    ]);

    return { success: true, message: `Free ${config.freeTrialMinutes}-minute trial started!` };
  };

  const processPaymentAndConnect = async (
    plan: HotspotPlan,
    method: PaymentMethod,
    accountIdentifier: string
  ): Promise<{ success: boolean; reference: string; message: string }> => {
    // Generate realistic payment reference
    const prefixMap: Record<PaymentMethod, string> = {
      mpesa: 'MPESA-',
      card: 'CARD-',
      voucher: 'VCH-',
      airtel: 'AIRTEL-'
    };
    const randCode = Math.random().toString(36).substring(2, 9).toUpperCase();
    const reference = `${prefixMap[method] || 'TX-'}${randCode}`;
    const nowIso = new Date().toISOString();

    // Create session
    const expiresAt = new Date(Date.now() + plan.durationMinutes * 60000).toISOString();
    const newSession: UserSession = {
      id: `sess_${Date.now()}`,
      macAddress: currentClient.macAddress,
      ipAddress: currentClient.ipAddress,
      hostname: currentClient.hostname,
      deviceType: currentClient.deviceType,
      planId: plan.id,
      planName: plan.name,
      speedDownMbps: plan.speedDownMbps,
      speedUpMbps: plan.speedUpMbps,
      connectedAt: nowIso,
      expiresAt,
      bytesDownMb: 0.1,
      bytesUpMb: 0.05,
      signalStrengthDbm: currentClient.signalStrengthDbm,
      status: 'active'
    };

    setSessions((prev) => [
      newSession,
      ...prev.filter((s) => s.macAddress.toLowerCase() !== currentClient.macAddress.toLowerCase())
    ]);

    // Record transaction
    const newTx: PaymentTransaction = {
      id: `tx_${Date.now()}`,
      reference,
      method,
      amount: plan.price,
      currency: plan.currency,
      accountPhone: accountIdentifier,
      planId: plan.id,
      planName: plan.name,
      status: 'completed',
      timestamp: nowIso,
      macAddress: currentClient.macAddress
    };
    setTransactions((prev) => [newTx, ...prev]);

    return {
      success: true,
      reference,
      message: `Payment confirmed! Enjoy ${plan.speedDownMbps} Mbps internet.`
    };
  };

  const disconnectCurrentClient = () => {
    setSessions((prev) =>
      prev.map((s) =>
        s.macAddress.toLowerCase() === currentClient.macAddress.toLowerCase()
          ? { ...s, status: 'expired' }
          : s
      )
    );
  };

  const disconnectSession = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, status: 'expired' } : s))
    );
  };

  const extendSession = (sessionId: string, additionalMinutes: number) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        const currentExp = new Date(s.expiresAt).getTime();
        const newExp = new Date(Math.max(Date.now(), currentExp) + additionalMinutes * 60000).toISOString();
        return { ...s, expiresAt: newExp, status: 'active' };
      })
    );
  };

  const throttleSession = (sessionId: string, speedDown: number, speedUp: number) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? { ...s, speedDownMbps: speedDown, speedUpMbps: speedUp }
          : s
      )
    );
  };

  const resetAllData = () => {
    localStorage.clear();
    setConfig(initialConfig);
    setPlans(initialPlans);
    setVouchers(initialVouchers);
    setSessions(initialSessions);
    setTransactions(initialTransactions);
  };

  return (
    <HotspotContext.Provider
      value={{
        config,
        updateConfig,
        plans,
        addPlan,
        updatePlan,
        deletePlan,
        vouchers,
        generateVouchers,
        redeemVoucher,
        deleteVoucher,
        sessions,
        disconnectSession,
        extendSession,
        throttleSession,
        transactions,
        currentClient,
        activeSession,
        connectFreeTrial,
        processPaymentAndConnect,
        disconnectCurrentClient,
        activeView,
        setActiveView,
        selectedAdminTab,
        setSelectedAdminTab,
        resetAllData
      }}
    >
      {children}
    </HotspotContext.Provider>
  );
};

export const useHotspot = () => {
  const context = useContext(HotspotContext);
  if (!context) {
    throw new Error('useHotspot must be used within a HotspotProvider');
  }
  return context;
};
