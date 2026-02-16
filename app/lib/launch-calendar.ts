/**
 * LAUNCH CALENDAR
 * 
 * Real data from Ledger's marketing/launch calendar
 * Source: Internal spreadsheet (Jan 2026)
 * 
 * Tracks: Chain releases, LLM/LLD versions, comms dates
 */

export type IntegrationScope = 'Coin' | 'Token' | 'Coin & tokens' | 'Other';
export type ReleaseStatus = 'Ready' | 'Released' | 'In Progress' | 'Pending' | 'Release not needed';

export interface LaunchCalendarEntry {
  chain: string;
  scope: IntegrationScope;
  features: {
    sendReceive: boolean;
    buySell: boolean;
    swapCEX: boolean;
    swapDEX: boolean;
    stake: boolean;
  };
  otherComments?: string;
  technical: {
    llmVersion?: string;
    lldVersion?: string;
    llmDate?: string;
    lldDate?: string;
  };
  bufferDays: number;
  suggestedCommsDate: string;
  status: ReleaseStatus;
  notes?: string;
  ctaLink?: string;
}

/**
 * LAUNCH CALENDAR DATA
 * Parsed from screenshot - marketing/launch calendar
 */
export const LAUNCH_CALENDAR: LaunchCalendarEntry[] = [
  // ==================== COMPLETED (2025) ====================
  {
    chain: 'TON',
    scope: 'Coin',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: false, stake: true },
    technical: { llmVersion: 'LLM 3.90', lldVersion: 'LLD 2.124', llmDate: '2025-08-20', lldDate: '2025-08-11' },
    bufferDays: 7,
    suggestedCommsDate: '2025-08-27',
    status: 'Released',
  },
  {
    chain: 'Ondo',
    scope: 'Token',
    features: { sendReceive: true, buySell: false, swapCEX: false, swapDEX: false, stake: false },
    technical: {},
    bufferDays: 7,
    suggestedCommsDate: '2025-09-03',
    status: 'Release not needed',
  },
  {
    chain: 'Canton',
    scope: 'Coin',
    features: { sendReceive: true, buySell: false, swapCEX: false, swapDEX: false, stake: false },
    otherComments: 'Livio AIT-ALI',
    technical: {},
    bufferDays: 7,
    suggestedCommsDate: '2025-09-20',
    status: 'Release not needed',
  },
  {
    chain: 'Sui',
    scope: 'Coin',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: false, stake: true },
    technical: { llmVersion: 'LLM 3.92', lldVersion: 'LLD 2.128', llmDate: '2025-09-09', lldDate: '2025-09-16' },
    bufferDays: 7,
    suggestedCommsDate: '2025-09-23',
    status: 'Released',
    notes: 'Co-branded validator with P2P',
  },
  {
    chain: 'Hedera',
    scope: 'Token',
    features: { sendReceive: true, buySell: false, swapCEX: false, swapDEX: false, stake: false },
    otherComments: 'HTS only',
    technical: { llmVersion: 'LLM 3.92', lldVersion: 'LLD 2.128', llmDate: '2025-09-09', lldDate: '2025-09-16' },
    bufferDays: 7,
    suggestedCommsDate: '2025-09-23',
    status: 'Released',
  },
  {
    chain: 'Sui',
    scope: 'Token',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: true, stake: false },
    technical: {},
    bufferDays: 7,
    suggestedCommsDate: '2025-10-09',
    status: 'Ready',
    notes: 'Changelly (CETUS, DEEP, SUDENG, LOFI, SCA, USDC, WAL)',
  },
  {
    chain: 'HyperEVM',
    scope: 'Coin & tokens',
    features: { sendReceive: true, buySell: false, swapCEX: false, swapDEX: false, stake: false },
    technical: {},
    bufferDays: 5,
    suggestedCommsDate: '2025-10-09',
    status: 'Ready',
  },
  {
    chain: 'HyperEVM',
    scope: 'Coin',
    features: { sendReceive: false, buySell: false, swapCEX: true, swapDEX: false, stake: false },
    otherComments: 'HYPE token for swap on CEX',
    technical: {},
    bufferDays: 7,
    suggestedCommsDate: '2025-10-28',
    status: 'Ready',
  },
  {
    chain: 'Kaspa',
    scope: 'Coin',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: false, stake: false },
    technical: {},
    bufferDays: 7,
    suggestedCommsDate: '2025-11-04',
    status: 'Ready',
  },
  {
    chain: 'Sui',
    scope: 'Other',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: false, stake: false },
    otherComments: 'Airdrop program phase 1',
    technical: {},
    bufferDays: 7,
    suggestedCommsDate: '2025-11-06',
    status: 'Release not needed',
  },
  {
    chain: 'Monad',
    scope: 'Coin & tokens',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: true, stake: false },
    otherComments: 'Day One support',
    technical: { llmVersion: 'LLM R22', lldVersion: 'LLD R22' },
    bufferDays: 7,
    suggestedCommsDate: '2025-11-24',
    status: 'Ready',
  },
  {
    chain: 'Celo',
    scope: 'Coin',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: true, stake: false },
    technical: {},
    bufferDays: 7,
    suggestedCommsDate: '2025-12-04',
    status: 'Released',
    notes: 'Swap first',
  },
  {
    chain: 'Celo',
    scope: 'Token',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: true, stake: false },
    technical: {},
    bufferDays: 7,
    suggestedCommsDate: '2025-12-04',
    status: 'Released',
    notes: 'Followed by Tokens on Celo',
  },
  {
    chain: 'Kaspa',
    scope: 'Coin',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: true, stake: false },
    technical: {},
    bufferDays: 7,
    suggestedCommsDate: '2025-12-10',
    status: 'Released',
  },

  // ==================== Q1 2026 ====================
  {
    chain: 'Hedera',
    scope: 'Coin',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: true, stake: false },
    otherComments: 'HBAR',
    technical: { llmVersion: 'LWM-3.101', lldVersion: 'LWD-2.135.1', llmDate: '2026-01-15', lldDate: '2026-01-05' },
    bufferDays: 7,
    suggestedCommsDate: '2026-01-22',
    status: 'Ready',
  },
  {
    chain: 'Hedera',
    scope: 'Token',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: false, stake: false },
    otherComments: 'ERC-20',
    technical: { llmVersion: 'LWM-3.101', lldVersion: 'LWD-2.135.1', llmDate: '2026-01-15', lldDate: '2026-01-05' },
    bufferDays: 7,
    suggestedCommsDate: '2026-01-22',
    status: 'Ready',
  },
  {
    chain: 'Somnia',
    scope: 'Coin',
    features: { sendReceive: true, buySell: false, swapCEX: false, swapDEX: false, stake: false },
    technical: { llmVersion: 'LWM-3.101', lldVersion: 'LWD-2.135.1', llmDate: '2026-01-15', lldDate: '2026-01-05' },
    bufferDays: 7,
    suggestedCommsDate: '2026-01-22',
    status: 'Ready',
  },
  {
    chain: '0G',
    scope: 'Coin',
    features: { sendReceive: true, buySell: false, swapCEX: false, swapDEX: false, stake: false },
    technical: { llmVersion: 'LWM-3.101', lldVersion: 'LWD-2.135.1', llmDate: '2026-01-15', lldDate: '2026-01-05' },
    bufferDays: 7,
    suggestedCommsDate: '2026-01-22',
    status: 'Ready',
  },
  {
    chain: 'Etherlink',
    scope: 'Coin & tokens',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: true, stake: false },
    technical: { llmVersion: 'LWM-3.101', lldVersion: 'LWD-2.135.1', llmDate: '2026-01-15', lldDate: '2026-01-05' },
    bufferDays: 7,
    suggestedCommsDate: '2026-01-22',
    status: 'Ready',
  },
  {
    chain: 'Sei',
    scope: 'Coin',
    features: { sendReceive: true, buySell: false, swapCEX: false, swapDEX: false, stake: false },
    technical: { llmVersion: 'LWM-3.101', lldVersion: 'LWD-2.135.1', llmDate: '2026-01-15', lldDate: '2026-01-05' },
    bufferDays: 7,
    suggestedCommsDate: '2026-01-22',
    status: 'Ready',
  },
  {
    chain: 'Zcash',
    scope: 'Coin',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: true, stake: false },
    technical: { llmVersion: 'LWM-26R2', lldVersion: 'LWD-26R2' },
    bufferDays: 7,
    suggestedCommsDate: '2026-02-04',
    status: 'Ready',
  },
  {
    chain: 'Monad',
    scope: 'Coin & tokens',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: true, stake: false },
    otherComments: 'Lower confidence',
    technical: { llmVersion: 'LWM-26R2', lldVersion: 'LWD-26R3', llmDate: '2026-02-02', lldDate: '2026-02-02' },
    bufferDays: 7,
    suggestedCommsDate: '2026-02-09',
    status: 'Ready',
  },
  {
    chain: 'Somnia',
    scope: 'Token',
    features: { sendReceive: true, buySell: false, swapCEX: false, swapDEX: false, stake: false },
    technical: { llmVersion: 'LWM-26R2', lldVersion: 'LWD-26R3', llmDate: '2026-02-02', lldDate: '2026-02-02' },
    bufferDays: 7,
    suggestedCommsDate: '2026-02-09',
    status: 'Ready',
  },
  {
    chain: '0G',
    scope: 'Token',
    features: { sendReceive: true, buySell: false, swapCEX: false, swapDEX: false, stake: false },
    technical: { llmVersion: 'LWM-26R2', lldVersion: 'LWD-26R3', llmDate: '2026-02-02', lldDate: '2026-02-02' },
    bufferDays: 7,
    suggestedCommsDate: '2026-02-09',
    status: 'Ready',
  },
  {
    chain: 'Sei',
    scope: 'Coin & tokens',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: true, stake: false },
    technical: { llmVersion: 'LWM-26R2', lldVersion: 'LWD-26R3', llmDate: '2026-02-02', lldDate: '2026-02-02' },
    bufferDays: 7,
    suggestedCommsDate: '2026-02-09',
    status: 'Ready',
  },
  {
    chain: 'Etherlink',
    scope: 'Coin & tokens',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: true, stake: false },
    technical: { llmVersion: 'LWM-26R2', lldVersion: 'LWD-26R3', llmDate: '2026-02-02', lldDate: '2026-02-02' },
    bufferDays: 7,
    suggestedCommsDate: '2026-02-09',
    status: 'Ready',
  },
  {
    chain: 'Ondo',
    scope: 'Token',
    features: { sendReceive: false, buySell: false, swapCEX: false, swapDEX: true, stake: false },
    otherComments: 'Any updates',
    technical: {},
    bufferDays: 7,
    suggestedCommsDate: '2026-02-16',
    status: 'Pending',
    notes: 'dependent on 1inch fusion integration',
  },
  {
    chain: 'Canton',
    scope: 'Coin',
    features: { sendReceive: true, buySell: false, swapCEX: false, swapDEX: false, stake: false },
    otherComments: 'Precise date TBC',
    technical: { llmVersion: 'LWM-26R3', lldVersion: 'LWD-26R4', llmDate: '2026-02-10', lldDate: '2026-02-16' },
    bufferDays: 7,
    suggestedCommsDate: '2026-02-23',
    status: 'Pending',
    notes: 'Tech is ready but legal',
  },
];

/**
 * Get upcoming launches (next 30 days)
 */
export function getUpcomingLaunches(): LaunchCalendarEntry[] {
  const today = new Date();
  const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
  
  return LAUNCH_CALENDAR.filter(entry => {
    const commsDate = new Date(entry.suggestedCommsDate);
    return commsDate >= today && commsDate <= thirtyDaysFromNow;
  }).sort((a, b) => 
    new Date(a.suggestedCommsDate).getTime() - new Date(b.suggestedCommsDate).getTime()
  );
}

/**
 * Get chains by status
 */
export function getLaunchesByStatus(status: ReleaseStatus): LaunchCalendarEntry[] {
  return LAUNCH_CALENDAR.filter(entry => entry.status === status);
}

/**
 * Get calendar stats
 */
export function getCalendarStats() {
  return {
    total: LAUNCH_CALENDAR.length,
    released: LAUNCH_CALENDAR.filter(e => e.status === 'Released').length,
    ready: LAUNCH_CALENDAR.filter(e => e.status === 'Ready').length,
    pending: LAUNCH_CALENDAR.filter(e => e.status === 'Pending').length,
    inProgress: LAUNCH_CALENDAR.filter(e => e.status === 'In Progress').length,
  };
}

/**
 * Get unique chains in calendar
 */
export function getUniqueChains(): string[] {
  return [...new Set(LAUNCH_CALENDAR.map(e => e.chain))];
}

