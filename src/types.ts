export interface HotspotPlan {
  id: string;
  name: string;
  badge?: string;
  description: string;
  price: number;
  currency: string;
  durationMinutes: number; // e.g. 60, 180, 1440, 10080
  speedDownMbps: number;
  speedUpMbps: number;
  dataLimitMb: number | null; // null = Unlimited
  deviceLimit: number;
  popular?: boolean;
}

export type PaymentMethod = 'mpesa' | 'card' | 'voucher' | 'airtel';

export interface UserSession {
  id: string;
  macAddress: string;
  ipAddress: string;
  hostname: string;
  deviceType: 'ios' | 'android' | 'laptop' | 'other';
  planId: string;
  planName: string;
  speedDownMbps: number;
  speedUpMbps: number;
  connectedAt: string;
  expiresAt: string;
  bytesDownMb: number;
  bytesUpMb: number;
  signalStrengthDbm: number; // e.g. -54 dBm
  status: 'active' | 'paused' | 'expired';
}

export interface Voucher {
  code: string;
  planId: string;
  planName: string;
  durationMinutes: number;
  price: number;
  currency: string;
  createdAt: string;
  status: 'unused' | 'active' | 'expired';
  usedAt?: string;
  usedByMac?: string;
}

export interface PaymentTransaction {
  id: string;
  reference: string;
  method: PaymentMethod;
  amount: number;
  currency: string;
  accountPhone: string;
  planId: string;
  planName: string;
  status: 'completed' | 'processing' | 'failed';
  timestamp: string;
  macAddress: string;
}

export interface HotspotConfig {
  ssid: string;
  venueName: string;
  location: string;
  currency: string;
  supportPhone: string;
  supportEmail: string;
  welcomeHeadline: string;
  welcomeSubheadline: string;
  termsNotice: string;
  freeTrialMinutes: number;
  freeTrialSpeedMbps: number;
  allowFreeTrial: boolean;
  gatewayIp: string;
  routerOsModel: string;
  walledGardenDomains: string[];
}
