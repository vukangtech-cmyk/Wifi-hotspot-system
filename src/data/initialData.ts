import { HotspotConfig, HotspotPlan, PaymentTransaction, UserSession, Voucher } from '../types';

export const initialConfig: HotspotConfig = {
  ssid: 'SkyNet-Hotspot-5G',
  venueName: 'Vukang Tech Hotspot Network',
  location: 'Central Plaza & Cyber Hub',
  currency: 'USD',
  supportPhone: '+1 (800) 555-WIFI',
  supportEmail: 'support@vukangtech.wifi',
  welcomeHeadline: 'Connect to High-Speed Internet',
  welcomeSubheadline: 'Ultra-fast fiber Wi-Fi. Choose a pass or redeem a voucher to get online immediately.',
  termsNotice: 'By connecting, you agree to our Fair Usage Policy and Terms of Service. Adult content and malicious traffic are restricted.',
  allowFreeTrial: true,
  freeTrialMinutes: 15,
  freeTrialSpeedMbps: 5,
  gatewayIp: '192.168.88.1',
  routerOsModel: 'MikroTik CCR2004-16G-2S+ (RouterOS v7.14)',
  walledGardenDomains: [
    'safaricom.co.ke',
    'mpesa.com',
    'stripe.com',
    'google.com',
    'vukangtech.com'
  ]
};

export const initialPlans: HotspotPlan[] = [
  {
    id: 'plan_1h',
    name: '1-Hour Quick Pass',
    badge: 'Express',
    description: 'Perfect for quick browsing, email checking, and social media updates.',
    price: 1.00,
    currency: 'USD',
    durationMinutes: 60,
    speedDownMbps: 15,
    speedUpMbps: 8,
    dataLimitMb: null,
    deviceLimit: 1
  },
  {
    id: 'plan_3h',
    name: '3-Hour Study & Work',
    badge: 'Popular',
    popular: true,
    description: 'Great for remote work sessions, research, and high-definition video calls.',
    price: 2.50,
    currency: 'USD',
    durationMinutes: 180,
    speedDownMbps: 25,
    speedUpMbps: 15,
    dataLimitMb: null,
    deviceLimit: 1
  },
  {
    id: 'plan_24h',
    name: '24-Hour Day Pass',
    badge: 'Best Value',
    popular: false,
    description: 'Full day unrestricted fast access. Streaming, gaming, and large downloads.',
    price: 5.00,
    currency: 'USD',
    durationMinutes: 1440,
    speedDownMbps: 40,
    speedUpMbps: 20,
    dataLimitMb: null,
    deviceLimit: 2
  },
  {
    id: 'plan_7d',
    name: '7-Day Weekly Bundle',
    badge: 'Pro User',
    description: 'Uninterrupted weekly connection for visitors and power users.',
    price: 18.00,
    currency: 'USD',
    durationMinutes: 10080,
    speedDownMbps: 60,
    speedUpMbps: 30,
    dataLimitMb: null,
    deviceLimit: 3
  },
  {
    id: 'plan_30d',
    name: '30-Day Monthly Pass',
    badge: 'Maximum Speed',
    description: 'Enterprise-grade prioritized bandwidth with multi-device support.',
    price: 45.00,
    currency: 'USD',
    durationMinutes: 43200,
    speedDownMbps: 100,
    speedUpMbps: 50,
    dataLimitMb: null,
    deviceLimit: 4
  }
];

export const initialVouchers: Voucher[] = [
  {
    code: 'VK-882190',
    planId: 'plan_1h',
    planName: '1-Hour Quick Pass',
    durationMinutes: 60,
    price: 1.00,
    currency: 'USD',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    status: 'unused'
  },
  {
    code: 'VK-391442',
    planId: 'plan_3h',
    planName: '3-Hour Study & Work',
    durationMinutes: 180,
    price: 2.50,
    currency: 'USD',
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    status: 'unused'
  },
  {
    code: 'VK-774019',
    planId: 'plan_24h',
    planName: '24-Hour Day Pass',
    durationMinutes: 1440,
    price: 5.00,
    currency: 'USD',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    status: 'unused'
  },
  {
    code: 'VK-552091',
    planId: 'plan_7d',
    planName: '7-Day Weekly Bundle',
    durationMinutes: 10080,
    price: 18.00,
    currency: 'USD',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    status: 'unused'
  },
  {
    code: 'VK-110488',
    planId: 'plan_1h',
    planName: '1-Hour Quick Pass',
    durationMinutes: 60,
    price: 1.00,
    currency: 'USD',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    status: 'active',
    usedAt: new Date(Date.now() - 1800000).toISOString(),
    usedByMac: '94:E6:F7:2C:19:B4'
  }
];

export const initialSessions: UserSession[] = [
  {
    id: 'sess_1',
    macAddress: '94:E6:F7:2C:19:B4',
    ipAddress: '192.168.88.102',
    hostname: 'iPhone-15-Pro',
    deviceType: 'ios',
    planId: 'plan_1h',
    planName: '1-Hour Quick Pass',
    speedDownMbps: 15,
    speedUpMbps: 8,
    connectedAt: new Date(Date.now() - 1800000).toISOString(),
    expiresAt: new Date(Date.now() + 1800000).toISOString(),
    bytesDownMb: 245.8,
    bytesUpMb: 34.2,
    signalStrengthDbm: -56,
    status: 'active'
  },
  {
    id: 'sess_2',
    macAddress: 'F0:18:98:A2:4E:91',
    ipAddress: '192.168.88.105',
    hostname: 'MacBook-Pro-M2',
    deviceType: 'laptop',
    planId: 'plan_24h',
    planName: '24-Hour Day Pass',
    speedDownMbps: 40,
    speedUpMbps: 20,
    connectedAt: new Date(Date.now() - 14400000).toISOString(),
    expiresAt: new Date(Date.now() + 72000000).toISOString(),
    bytesDownMb: 1420.5,
    bytesUpMb: 432.1,
    signalStrengthDbm: -48,
    status: 'active'
  },
  {
    id: 'sess_3',
    macAddress: '28:6A:B8:31:7C:1E',
    ipAddress: '192.168.88.118',
    hostname: 'Samsung-Galaxy-S24',
    deviceType: 'android',
    planId: 'plan_3h',
    planName: '3-Hour Study & Work',
    speedDownMbps: 25,
    speedUpMbps: 15,
    connectedAt: new Date(Date.now() - 5400000).toISOString(),
    expiresAt: new Date(Date.now() + 5400000).toISOString(),
    bytesDownMb: 890.3,
    bytesUpMb: 120.4,
    signalStrengthDbm: -62,
    status: 'active'
  }
];

export const initialTransactions: PaymentTransaction[] = [
  {
    id: 'tx_101',
    reference: 'MPESA-QRT89218',
    method: 'mpesa',
    amount: 5.00,
    currency: 'USD',
    accountPhone: '+254 712 345 678',
    planId: 'plan_24h',
    planName: '24-Hour Day Pass',
    status: 'completed',
    timestamp: new Date(Date.now() - 14400000).toISOString(),
    macAddress: 'F0:18:98:A2:4E:91'
  },
  {
    id: 'tx_102',
    reference: 'CARD-AUTH-4921',
    method: 'card',
    amount: 2.50,
    currency: 'USD',
    accountPhone: 'user.buyer@gmail.com',
    planId: 'plan_3h',
    planName: '3-Hour Study & Work',
    status: 'completed',
    timestamp: new Date(Date.now() - 5400000).toISOString(),
    macAddress: '28:6A:B8:31:7C:1E'
  },
  {
    id: 'tx_103',
    reference: 'VCH-VK-110488',
    method: 'voucher',
    amount: 1.00,
    currency: 'USD',
    accountPhone: 'Voucher PIN: VK-110488',
    planId: 'plan_1h',
    planName: '1-Hour Quick Pass',
    status: 'completed',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    macAddress: '94:E6:F7:2C:19:B4'
  }
];
