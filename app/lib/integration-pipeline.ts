/**
 * INTEGRATION PIPELINE
 *
 * PRIMARY SOURCE (canonical candidate list — retrieve via MCP when syncing):
 *   https://ledgerhq.atlassian.net/wiki/spaces/BI/database/6144852417
 *   Confluence space BI, database view 6144852417 — most important pipeline list.
 *
 * Also referenced: NA roadmap page
 *   https://ledgerhq.atlassian.net/wiki/spaces/NA/pages/6597148708 (2026 Device apps roadmap)
 *
 * Last updated in this file: see PIPELINE_LAST_UPDATED below.
 *
 * 2025 Achievements: 21 integrations (13 with contract + 8 without)
 * - 5 + 4 standards, 5 + 3 advanced, 3 + 2 complex
 */

export type PipelineStatus = 
  | 'WIP'                      // Work in progress
  | 'PARKING_LOT'              // On hold / backlog
  | 'TECH_ASSESSMENT'          // Under technical assessment
  | 'COMPLETED'                // Integration complete
  | 'CANCELLED';               // Not proceeding

export type IntegrationTier = 
  | 'STANDARD'     // Simple integrations (EVM forks, etc.)
  | 'ADVANCED'     // Moderate complexity
  | 'COMPLEX';     // High complexity (new VMs, ZK, etc.)

export type TShirtSize = 'XS' | 'S' | 'M' | 'L' | 'XL';

export interface PipelineCandidate {
  chainName: string;
  tier: IntegrationTier;
  status: PipelineStatus;
  deviceAppStatus: string;
  tShirtSize?: TShirtSize;
  notes?: string;
  jiraTicket?: string;
  confluencePageId?: string;
}

/**
 * 2026 INTEGRATION OBJECTIVES (from Confluence)
 */
export const INTEGRATION_OBJECTIVES_2026 = {
  option1: { standard: 7, advanced: 4, complex: 3 },  // Conservative
  option2: { standard: 14, advanced: 4, complex: 2 }, // Aggressive
  option3: { standard: 11, advanced: 5, complex: 2 }, // Balanced
  
  // T-shirt size to weeks mapping
  tShirtToWeeks: {
    XS: 1,   // ~1 week (CAL update only)
    S: 3,   // ~3 weeks
    M: 6,   // ~6 weeks
    L: 10,  // ~10 weeks
    XL: 16, // ~16 weeks (complex integrations)
  },
  
  // T-shirt size to cost mapping (estimated, Feb 2026)
  tShirtToCost: {
    XS: 5000,
    S: 15000,
    M: 30000,
    L: 50000,
    XL: 80000,
  }
};

/** Last time the pipeline list was updated in this codebase (manual sync from Confluence). */
export const PIPELINE_LAST_UPDATED = '2026-02-10';

/**
 * CURRENT PIPELINE — Manual sync from Confluence.
 * Primary source: BI database https://ledgerhq.atlassian.net/wiki/spaces/BI/database/6144852417 (retrieve via MCP).
 * "Awaiting technical assessment" = this list + optional live Jira tech-assessment issues when JIRA_* set.
 */
export const INTEGRATION_PIPELINE: PipelineCandidate[] = [
  // ==================== STANDARD TIER - WIP ====================
  {
    chainName: '0G Gravity',
    tier: 'STANDARD',
    status: 'WIP',
    deviceAppStatus: 'EVM to be added to CAL',
    tShirtSize: 'XS',
  },
  {
    chainName: 'Monad',
    tier: 'STANDARD',
    status: 'COMPLETED',
    deviceAppStatus: 'Integrated (in app/CAL)',
    notes: 'Day One support; integration complete.',
  },
  {
    chainName: 'Plume',
    tier: 'STANDARD',
    status: 'WIP',
    deviceAppStatus: 'EVM to be added to CAL',
    tShirtSize: 'XS',
  },
  {
    chainName: 'SEI',
    tier: 'STANDARD',
    status: 'WIP',
    deviceAppStatus: 'Already in app/CAL',
  },
  {
    chainName: 'Somnia',
    tier: 'STANDARD',
    status: 'WIP',
    deviceAppStatus: 'To be added to CAL',
    tShirtSize: 'XS',
  },

  // ==================== STANDARD TIER - PARKING LOT ====================
  {
    chainName: 'ADI',
    tier: 'STANDARD',
    status: 'PARKING_LOT',
    deviceAppStatus: 'EVM to be added to CAL',
    tShirtSize: 'XS',
  },
  {
    chainName: 'Apex Fusion',
    tier: 'STANDARD',
    status: 'PARKING_LOT',
    deviceAppStatus: 'EVM to be added to CAL',
    tShirtSize: 'XS',
  },
  {
    chainName: 'Babylon',
    tier: 'STANDARD',
    status: 'PARKING_LOT',
    deviceAppStatus: 'EVM to be added to CAL',
    tShirtSize: 'XS',
  },
  {
    chainName: 'Chiliz',
    tier: 'STANDARD',
    status: 'PARKING_LOT',
    deviceAppStatus: 'EVM to be added to CAL',
    tShirtSize: 'XS',
  },
  {
    chainName: 'Circle Arc',
    tier: 'STANDARD',
    status: 'PARKING_LOT',
    deviceAppStatus: 'EVM to be added to CAL',
    tShirtSize: 'XS',
  },
  {
    chainName: 'Citrea',
    tier: 'STANDARD',
    status: 'PARKING_LOT',
    deviceAppStatus: 'EVM to be added to CAL',
    tShirtSize: 'XS',
  },
  {
    chainName: 'Katana',
    tier: 'STANDARD',
    status: 'PARKING_LOT',
    deviceAppStatus: 'EVM to be added to CAL',
    tShirtSize: 'XS',
  },
  {
    chainName: 'Ondo',
    tier: 'STANDARD',
    status: 'PARKING_LOT',
    deviceAppStatus: 'EVM to be added to CAL',
    tShirtSize: 'XS',
    notes: 'dependent on 1inch fusion integration',
  },
  {
    chainName: 'Plasma',
    tier: 'STANDARD',
    status: 'PARKING_LOT',
    deviceAppStatus: 'EVM to be added to CAL',
    tShirtSize: 'XS',
  },
  {
    chainName: 'VANA Foundation',
    tier: 'STANDARD',
    status: 'PARKING_LOT',
    deviceAppStatus: 'To be added to CAL',
    tShirtSize: 'XS',
  },

  // ==================== ADVANCED TIER - WIP ====================
  {
    chainName: 'Berachain',
    tier: 'ADVANCED',
    status: 'WIP',
    deviceAppStatus: 'Already in app/CAL',
    notes: 'Under feature flag (not yet generally available).',
  },
  {
    chainName: 'Concordium',
    tier: 'ADVANCED',
    status: 'WIP',
    deviceAppStatus: 'App owned by Ledger (from Blooo)',
    tShirtSize: 'S',
    notes: 'Supports: Configure baker/delegation, Transfer, Register data',
  },
  {
    chainName: 'Core',
    tier: 'ADVANCED',
    status: 'WIP',
    deviceAppStatus: 'EVM in CAL + CoreDao app by Hoodies',
    tShirtSize: 'M',
    notes: 'BTC locking transactions on Bitcoin',
  },
  {
    chainName: 'Hedera',
    tier: 'ADVANCED',
    status: 'WIP',
    deviceAppStatus: 'App maintained by Blockydevs',
    tShirtSize: 'S',
  },
  {
    chainName: 'Stacks',
    tier: 'ADVANCED',
    status: 'WIP',
    deviceAppStatus: 'App from Zondax',
    tShirtSize: 'M',
  },
  {
    chainName: 'SUI',
    tier: 'ADVANCED',
    status: 'WIP',
    deviceAppStatus: 'App maintained by Hoodies',
    tShirtSize: 'S',
  },
  {
    chainName: 'Tezos',
    tier: 'ADVANCED',
    status: 'WIP',
    deviceAppStatus: 'App from Trillitech/Tezos foundation',
    tShirtSize: 'M',
  },

  // ==================== ADVANCED TIER - PARKING LOT ====================
  {
    chainName: 'BitTensor',
    tier: 'ADVANCED',
    status: 'PARKING_LOT',
    deviceAppStatus: 'TAO via Polkadot app (Zondax), needs dedicated',
    tShirtSize: 'M',
    notes: 'Staking not clear-signed',
  },
  {
    chainName: 'Flare',
    tier: 'ADVANCED',
    status: 'PARKING_LOT',
    deviceAppStatus: 'EVM in CAL + app by Zondax',
    tShirtSize: 'M',
  },
  {
    chainName: 'Fogo',
    tier: 'ADVANCED',
    status: 'PARKING_LOT',
    deviceAppStatus: 'No app yet',
    notes: 'Complexity TBD',
  },
  {
    chainName: 'IOTA',
    tier: 'ADVANCED',
    status: 'PARKING_LOT',
    deviceAppStatus: 'App by IOTA foundation',
    tShirtSize: 'M',
  },

  // ==================== COMPLEX TIER - WIP ====================
  {
    chainName: 'ALEO',
    tier: 'COMPLEX',
    status: 'WIP',
    deviceAppStatus: 'App developed by firmware apps team',
    tShirtSize: 'XL',
    notes: 'Complex integration currently being built. ZK proofs, custom curves (Pasta).',
  },
  {
    chainName: 'Zcash',
    tier: 'COMPLEX',
    status: 'WIP',
    deviceAppStatus: 'Rust rebuild for Shielded features',
    tShirtSize: 'XL',
  },

  // ==================== COMPLEX TIER - PARKING LOT ====================
  {
    chainName: 'Aztec',
    tier: 'COMPLEX',
    status: 'PARKING_LOT',
    deviceAppStatus: 'No app yet',
    tShirtSize: 'XL',
    notes: 'ZK privacy L2',
  },
  {
    chainName: 'Everscale',
    tier: 'COMPLEX',
    status: 'PARKING_LOT',
    deviceAppStatus: 'App by Blooo for Broxus',
    tShirtSize: 'L',
  },
  {
    chainName: 'Venom',
    tier: 'COMPLEX',
    status: 'PARKING_LOT',
    deviceAppStatus: 'Variant of Everscale',
    tShirtSize: 'L',
  },
  {
    chainName: 'Zama',
    tier: 'COMPLEX',
    status: 'PARKING_LOT',
    deviceAppStatus: 'No app yet',
    tShirtSize: 'XL',
    notes: 'FHE (Fully Homomorphic Encryption)',
  },

  // ==================== TECH ASSESSMENT IN PROGRESS ====================
  {
    chainName: 'Hemi',
    tier: 'STANDARD',
    status: 'TECH_ASSESSMENT',
    deviceAppStatus: 'Under assessment',
    notes: 'Bitcoin L2',
  },
  {
    chainName: 'MocaVerse',
    tier: 'STANDARD',
    status: 'TECH_ASSESSMENT',
    deviceAppStatus: 'Under assessment',
    notes: 'Also Moca Network',
  },
  {
    chainName: 'Moca Network',
    tier: 'STANDARD',
    status: 'TECH_ASSESSMENT',
    deviceAppStatus: 'Under assessment',
    notes: 'Tech assessment in progress.',
  },
  {
    chainName: 'Particle Network',
    tier: 'STANDARD',
    status: 'TECH_ASSESSMENT',
    deviceAppStatus: 'Under assessment',
  },
  {
    chainName: 'Stable Chain',
    tier: 'STANDARD',
    status: 'TECH_ASSESSMENT',
    deviceAppStatus: 'Under assessment',
  },
  {
    chainName: 'Zetachain',
    tier: 'STANDARD',
    status: 'TECH_ASSESSMENT',
    deviceAppStatus: 'Under assessment',
    notes: 'Omnichain interoperability',
  },
  // From user input - current active assessments
  {
    chainName: 'Theta',
    tier: 'ADVANCED',
    status: 'TECH_ASSESSMENT',
    deviceAppStatus: 'Under assessment',
    jiraTicket: 'LIVE-23936',
    notes: 'Video streaming blockchain',
  },
  {
    chainName: 'Keeta',
    tier: 'STANDARD',
    status: 'TECH_ASSESSMENT',
    deviceAppStatus: 'Under assessment',
    jiraTicket: 'LIVE-23823',
  },
  {
    chainName: 'Rialo',
    tier: 'STANDARD',
    status: 'TECH_ASSESSMENT',
    deviceAppStatus: 'Assessment completed',
    jiraTicket: 'LIVE-24819',
    notes: 'Tech assessment completed (Done). Scope: Send & receive, Token support, Swap, Staking, LES Support. Assigned to Livio AIT-ALI. High priority.',
  },

  // ==================== NEW CANDIDATES (Pipeline from Confluence: Pharos, Hemi, Fogo, Ronin, Midnight; TON is already integrated - see ledger-support) ====================
  {
    chainName: 'Midnight',
    tier: 'COMPLEX',
    status: 'PARKING_LOT',
    deviceAppStatus: 'Needs assessment',
    notes: 'Cardano sidechain with ZK privacy',
  },
  {
    chainName: 'Ronin',
    tier: 'STANDARD',
    status: 'PARKING_LOT',
    deviceAppStatus: 'EVM - needs CAL update',
    tShirtSize: 'XS',
    notes: 'Gaming EVM (Axie Infinity)',
  },
  {
    chainName: 'Pharos',
    tier: 'STANDARD',
    status: 'PARKING_LOT',
    deviceAppStatus: 'Needs assessment',
  },
];

/**
 * Get pipeline candidate by name
 */
export function getPipelineCandidate(chainName: string): PipelineCandidate | undefined {
  const normalized = chainName.toLowerCase().trim();
  return INTEGRATION_PIPELINE.find(
    c => c.chainName.toLowerCase() === normalized ||
         c.chainName.toLowerCase().includes(normalized) ||
         normalized.includes(c.chainName.toLowerCase())
  );
}

/**
 * Get all candidates by status
 */
export function getCandidatesByStatus(status: PipelineStatus): PipelineCandidate[] {
  return INTEGRATION_PIPELINE.filter(c => c.status === status);
}

/**
 * Get all candidates by tier
 */
export function getCandidatesByTier(tier: IntegrationTier): PipelineCandidate[] {
  return INTEGRATION_PIPELINE.filter(c => c.tier === tier);
}

/**
 * Get WIP (active work) count
 */
export function getActiveWorkCount(): number {
  return INTEGRATION_PIPELINE.filter(c => c.status === 'WIP').length;
}

/**
 * Get pipeline statistics
 */
export function getPipelineStats() {
  const byStatus = {
    wip: getCandidatesByStatus('WIP').length,
    parking_lot: getCandidatesByStatus('PARKING_LOT').length,
    tech_assessment: getCandidatesByStatus('TECH_ASSESSMENT').length,
    completed: getCandidatesByStatus('COMPLETED').length,
  };
  
  const byTier = {
    standard: getCandidatesByTier('STANDARD').length,
    advanced: getCandidatesByTier('ADVANCED').length,
    complex: getCandidatesByTier('COMPLEX').length,
  };
  
  return {
    total: INTEGRATION_PIPELINE.length,
    byStatus,
    byTier,
    activeWork: byStatus.wip,
  };
}

/**
 * Estimate effort for a chain based on T-shirt size
 */
export function estimateEffort(chainName: string): { weeks: number; cost: number } | null {
  const candidate = getPipelineCandidate(chainName);
  if (!candidate || !candidate.tShirtSize) return null;
  
  return {
    weeks: INTEGRATION_OBJECTIVES_2026.tShirtToWeeks[candidate.tShirtSize],
    cost: INTEGRATION_OBJECTIVES_2026.tShirtToCost[candidate.tShirtSize],
  };
}

/**
 * Check if chain is in pipeline (any status)
 */
export function isInPipeline(chainName: string): boolean {
  return getPipelineCandidate(chainName) !== undefined;
}

/**
 * Get recommended tier for a chain based on characteristics
 */
export function recommendTier(
  family: string,
  hasExistingApp: boolean,
  hasZKFeatures: boolean,
  hasPrivacyFeatures: boolean
): IntegrationTier {
  // Complex: ZK, privacy, or fully new VM
  if (hasZKFeatures || hasPrivacyFeatures) return 'COMPLEX';
  
  // Standard: EVM with existing infrastructure
  if (family === 'EVM' && hasExistingApp) return 'STANDARD';
  
  // Advanced: Everything else
  return 'ADVANCED';
}

/**
 * Get XS effort chains (EVM CAL updates only)
 */
export function getQuickWins(): PipelineCandidate[] {
  return INTEGRATION_PIPELINE.filter(c => c.tShirtSize === 'XS');
}
