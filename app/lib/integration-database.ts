/**
 * INTEGRATION DATABASE
 * Central source of truth for all Ledger blockchain integrations
 * 
 * Status tracking, historical data, and lessons learned
 * Maintained by: Product Team + Engineering
 */

export type IntegrationStatus = 
  | 'SUPPORTED'      // Live in Ledger Live
  | 'IN_PROGRESS'    // Active development
  | 'APPROVED'       // Approved, awaiting resources
  | 'EVALUATION'     // Under technical review
  | 'PLANNED'        // On roadmap
  | 'REJECTED'       // Not pursuing
  | 'ON_HOLD';       // Paused

export type ChainFamily = 
  | 'EVM' 
  | 'Bitcoin' 
  | 'Cosmos' 
  | 'Solana' 
  | 'Move' 
  | 'Substrate' 
  | 'Custom';

export interface IntegrationRecord {
  // Basic info
  chainName: string;
  chainId?: string;
  ticker: string;
  status: IntegrationStatus;
  
  // Categorization
  family: ChainFamily;
  architecture: string; // 'L1', 'L2', 'Rollup', 'Sidechain', etc.
  
  // Integration details (for SUPPORTED chains)
  launchDate?: string;           // ISO date when released
  ledgerLiveVersion?: string;    // Version when released
  hardwareSupport?: string[];    // ['Nano S Plus', 'Nano X', 'Stax']
  repositoryUrl?: string;        // GitHub URL to integration code
  
  // Historical data
  initialComplexityEstimate?: 'LOW' | 'MEDIUM' | 'HIGH';
  actualComplexity?: 'LOW' | 'MEDIUM' | 'HIGH';
  estimatedWeeks?: number;       // Initial estimate
  integrationDuration?: number;  // Actual weeks taken
  engineersAssigned?: number;
  estimatedCost?: number;        // Initial estimate
  actualCost?: number;           // Actual cost
  
  // Learning
  blockers?: string[];           // What slowed us down
  lessonsLearned?: string[];     // What we learned
  keyChallenges?: string[];       // Major technical challenges
  
  // Business metrics at time of integration
  tvlAtIntegration?: number;
  marketRankAtIntegration?: number;
  protocolsAtIntegration?: number;
  
  // Tracking
  jiraTicket?: string;           // JIRA ticket ID
  githubPR?: string;             // Main PR URL
  
  // Timestamps
  timestamps: {
    evaluated?: string;          // First assessment
    approved?: string;           // Approved for development
    started?: string;            // Development started
    completed?: string;          // Development completed
    released?: string;           // Released to users
    lastUpdated?: string;        // Last status update
  };
  
  // Notes
  notes?: string;                // Free-form notes
}

/**
 * INTEGRATION HISTORY
 * 
 * This is the source of truth for all past integrations.
 * 
 * Data sources:
 * - Ledger Live releases
 * - GitHub repository history
 * - JIRA tickets (BIED project)
 * - Confluence: https://ledgerhq.atlassian.net/wiki/spaces/BI/
 * - Product team records
 * 
 * See also:
 * - integration-pipeline.ts: Current pipeline candidates
 * - ledger-support.ts: 91 supported chains with current status
 * - tech-assessment-form.ts: Assessment questionnaire
 */
export const INTEGRATION_HISTORY: IntegrationRecord[] = [
  // ==================== L1 BLOCKCHAINS ====================
  {
    chainName: 'Bitcoin',
    ticker: 'BTC',
    status: 'SUPPORTED',
    family: 'Bitcoin',
    architecture: 'L1',
    launchDate: '2016-01-01',
    hardwareSupport: ['Nano S', 'Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    repositoryUrl: 'https://github.com/LedgerHQ/ledger-live/tree/develop/libs/coin-modules/coin-bitcoin',
    initialComplexityEstimate: 'LOW',
    actualComplexity: 'LOW',
    estimatedWeeks: 4,
    integrationDuration: 4,
    lessonsLearned: [
      'UTXO model is the foundation for many other chains',
      'Segwit and native segwit require careful handling',
      'Transaction fee estimation is critical for user experience'
    ],
    timestamps: {
      released: '2016-01-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'Original Ledger integration. Foundation for all Bitcoin-based chains.'
  },
  {
    chainName: 'Ethereum',
    ticker: 'ETH',
    status: 'SUPPORTED',
    family: 'EVM',
    architecture: 'L1',
    launchDate: '2016-08-01',
    hardwareSupport: ['Nano S', 'Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    repositoryUrl: 'https://github.com/LedgerHQ/ledger-live/tree/develop/libs/coin-modules/coin-evm',
    initialComplexityEstimate: 'MEDIUM',
    actualComplexity: 'MEDIUM',
    estimatedWeeks: 6,
    integrationDuration: 8,
    lessonsLearned: [
      'EVM integration is the template for all EVM chains',
      'ERC-20 token handling adds significant complexity',
      'Gas estimation APIs vary in reliability',
      'Clear signing is essential for security'
    ],
    timestamps: {
      released: '2016-08-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'Foundation for all EVM integrations. Clear signing initiative ongoing.'
  },
  {
    chainName: 'Solana',
    ticker: 'SOL',
    status: 'SUPPORTED',
    family: 'Solana',
    architecture: 'L1',
    launchDate: '2021-06-15',
    ledgerLiveVersion: '2.31.0',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    repositoryUrl: 'https://github.com/LedgerHQ/ledger-live/tree/develop/libs/coin-modules/coin-solana',
    initialComplexityEstimate: 'MEDIUM',
    actualComplexity: 'MEDIUM',
    estimatedWeeks: 8,
    integrationDuration: 8,
    engineersAssigned: 2,
    blockers: [
      'SPL token standard required custom implementation',
      'Stake account management complexity'
    ],
    lessonsLearned: [
      'SPL token standard well-documented but requires custom handling',
      'Community SDKs are mature and helpful',
      'Staking mechanism more complex than expected',
      'Account derivation differs from BIP44'
    ],
    keyChallenges: [
      'Transaction signing with SPL tokens',
      'Account derivation for stake accounts'
    ],
    timestamps: {
      evaluated: '2021-04-01',
      approved: '2021-04-15',
      started: '2021-04-20',
      completed: '2021-06-10',
      released: '2021-06-15',
      lastUpdated: '2024-01-01'
    },
    notes: 'First non-EVM L1 integration. Set pattern for custom VM integrations.'
  },
  {
    chainName: 'Polkadot',
    ticker: 'DOT',
    status: 'SUPPORTED',
    family: 'Substrate',
    architecture: 'L1',
    launchDate: '2021-03-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    repositoryUrl: 'https://github.com/LedgerHQ/ledger-live/tree/develop/libs/coin-modules/coin-polkadot',
    initialComplexityEstimate: 'HIGH',
    actualComplexity: 'HIGH',
    estimatedWeeks: 12,
    integrationDuration: 14,
    engineersAssigned: 2,
    blockers: [
      'Substrate runtime upgrades require constant maintenance',
      'Nomination pools complexity'
    ],
    lessonsLearned: [
      'Substrate chains require more ongoing maintenance',
      'Runtime upgrades can break integrations',
      'Staking nomination system is complex but powerful'
    ],
    timestamps: {
      released: '2021-03-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'First Substrate integration. Zondax maintains the device app.'
  },
  {
    chainName: 'Cosmos Hub',
    ticker: 'ATOM',
    status: 'SUPPORTED',
    family: 'Cosmos',
    architecture: 'L1',
    launchDate: '2020-06-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    repositoryUrl: 'https://github.com/LedgerHQ/ledger-live/tree/develop/libs/coin-modules/coin-cosmos',
    initialComplexityEstimate: 'MEDIUM',
    actualComplexity: 'MEDIUM',
    estimatedWeeks: 8,
    integrationDuration: 10,
    lessonsLearned: [
      'Cosmos SDK is well-documented',
      'IBC adds complexity for cross-chain tokens',
      'Staking with multiple validators is unique'
    ],
    timestamps: {
      released: '2020-06-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'Foundation for all Cosmos-based chain integrations.'
  },
  {
    chainName: 'Cardano',
    ticker: 'ADA',
    status: 'SUPPORTED',
    family: 'Custom',
    architecture: 'L1',
    launchDate: '2020-09-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'HIGH',
    actualComplexity: 'HIGH',
    estimatedWeeks: 12,
    integrationDuration: 16,
    engineersAssigned: 2,
    blockers: [
      'Extended UTXO model is complex',
      'Native asset handling differs from other chains'
    ],
    lessonsLearned: [
      'EUTXO requires different mental model than account-based',
      'Cardano SDK (CSL) is comprehensive but complex',
      'Staking mechanism is unique - no locking required'
    ],
    timestamps: {
      released: '2020-09-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'VacuumLabs provides support for the Cardano app standardization.'
  },
  {
    chainName: 'Sui',
    ticker: 'SUI',
    status: 'SUPPORTED',
    family: 'Move',
    architecture: 'L1',
    launchDate: '2023-05-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'HIGH',
    actualComplexity: 'MEDIUM',
    estimatedWeeks: 10,
    integrationDuration: 8,
    engineersAssigned: 2,
    lessonsLearned: [
      'Move VM is well-designed and documented',
      'Object-centric model is different but logical',
      'TypeScript SDK is mature'
    ],
    timestamps: {
      released: '2023-05-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'App maintained by Hoodies. Alamgu to be removed.'
  },
  {
    chainName: 'Aptos',
    ticker: 'APT',
    status: 'SUPPORTED',
    family: 'Move',
    architecture: 'L1',
    launchDate: '2023-03-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'MEDIUM',
    actualComplexity: 'MEDIUM',
    estimatedWeeks: 8,
    integrationDuration: 8,
    lessonsLearned: [
      'Similar to Sui but with account-based model',
      'Move modules well-documented'
    ],
    timestamps: {
      released: '2023-03-01',
      lastUpdated: '2024-01-01'
    },
  },
  
  // ==================== EVM CHAINS ====================
  {
    chainName: 'Polygon',
    ticker: 'MATIC',
    status: 'SUPPORTED',
    family: 'EVM',
    architecture: 'L2',
    launchDate: '2021-05-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'LOW',
    actualComplexity: 'LOW',
    estimatedWeeks: 2,
    integrationDuration: 2,
    lessonsLearned: [
      'Standard EVM integration - quick to add',
      'Just needed CAL update for most functionality'
    ],
    timestamps: {
      released: '2021-05-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'Standard EVM integration. Enterprise support available.'
  },
  {
    chainName: 'Arbitrum',
    ticker: 'ARB',
    status: 'SUPPORTED',
    family: 'EVM',
    architecture: 'L2',
    launchDate: '2022-08-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'LOW',
    actualComplexity: 'LOW',
    estimatedWeeks: 1,
    integrationDuration: 1,
    lessonsLearned: ['Standard EVM L2 - minimal effort'],
    timestamps: {
      released: '2022-08-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'Enterprise support available.'
  },
  {
    chainName: 'Optimism',
    ticker: 'OP',
    status: 'SUPPORTED',
    family: 'EVM',
    architecture: 'L2',
    launchDate: '2022-06-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'LOW',
    actualComplexity: 'LOW',
    estimatedWeeks: 1,
    integrationDuration: 1,
    lessonsLearned: ['Standard EVM L2 - CAL update only'],
    timestamps: {
      released: '2022-06-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'Enterprise support available.'
  },
  {
    chainName: 'Base',
    ticker: 'BASE',
    status: 'SUPPORTED',
    family: 'EVM',
    architecture: 'L2',
    launchDate: '2023-08-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'LOW',
    actualComplexity: 'LOW',
    estimatedWeeks: 1,
    integrationDuration: 1,
    lessonsLearned: ['OP Stack L2 - very quick integration'],
    timestamps: {
      released: '2023-08-01',
      lastUpdated: '2024-01-01'
    },
  },
  {
    chainName: 'Avalanche C-Chain',
    ticker: 'AVAX',
    status: 'SUPPORTED',
    family: 'EVM',
    architecture: 'L1',
    launchDate: '2021-06-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'LOW',
    actualComplexity: 'LOW',
    estimatedWeeks: 2,
    integrationDuration: 2,
    lessonsLearned: ['C-Chain is standard EVM'],
    timestamps: {
      released: '2021-06-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'Enterprise support available.'
  },
  {
    chainName: 'BNB Smart Chain',
    ticker: 'BNB',
    status: 'SUPPORTED',
    family: 'EVM',
    architecture: 'L1',
    launchDate: '2021-02-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'LOW',
    actualComplexity: 'LOW',
    estimatedWeeks: 2,
    integrationDuration: 2,
    lessonsLearned: ['Standard EVM integration'],
    timestamps: {
      released: '2021-02-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'Enterprise support available.'
  },
  
  // ==================== BITCOIN-BASED ====================
  {
    chainName: 'Litecoin',
    ticker: 'LTC',
    status: 'SUPPORTED',
    family: 'Bitcoin',
    architecture: 'L1',
    launchDate: '2016-06-01',
    hardwareSupport: ['Nano S', 'Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'LOW',
    actualComplexity: 'LOW',
    estimatedWeeks: 2,
    integrationDuration: 2,
    lessonsLearned: ['Bitcoin fork - minimal changes needed'],
    timestamps: {
      released: '2016-06-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'Enterprise support available.'
  },
  {
    chainName: 'Dogecoin',
    ticker: 'DOGE',
    status: 'SUPPORTED',
    family: 'Bitcoin',
    architecture: 'L1',
    launchDate: '2019-01-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'LOW',
    actualComplexity: 'LOW',
    estimatedWeeks: 1,
    integrationDuration: 1,
    lessonsLearned: ['Standard Bitcoin fork'],
    timestamps: {
      released: '2019-01-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'Enterprise support available.'
  },
  
  // ==================== OTHER L1s ====================
  {
    chainName: 'Tron',
    ticker: 'TRX',
    status: 'SUPPORTED',
    family: 'Custom',
    architecture: 'L1',
    launchDate: '2020-03-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'MEDIUM',
    actualComplexity: 'MEDIUM',
    estimatedWeeks: 6,
    integrationDuration: 8,
    lessonsLearned: [
      'TRC-20 tokens similar to ERC-20 but different signing',
      'Energy/bandwidth model requires careful handling'
    ],
    timestamps: {
      released: '2020-03-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'Enterprise support available.'
  },
  {
    chainName: 'XRP',
    ticker: 'XRP',
    status: 'SUPPORTED',
    family: 'Custom',
    architecture: 'L1',
    launchDate: '2019-06-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'MEDIUM',
    actualComplexity: 'LOW',
    estimatedWeeks: 6,
    integrationDuration: 4,
    lessonsLearned: [
      'XRP Ledger has good documentation',
      'Trust lines for tokens add complexity'
    ],
    timestamps: {
      released: '2019-06-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'Enterprise support available.'
  },
  {
    chainName: 'Stellar',
    ticker: 'XLM',
    status: 'SUPPORTED',
    family: 'Custom',
    architecture: 'L1',
    launchDate: '2019-01-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'MEDIUM',
    actualComplexity: 'MEDIUM',
    estimatedWeeks: 6,
    integrationDuration: 6,
    lessonsLearned: ['Similar to XRP conceptually'],
    timestamps: {
      released: '2019-01-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'Enterprise support available.'
  },
  {
    chainName: 'TON',
    ticker: 'TON',
    status: 'SUPPORTED',
    family: 'Custom',
    architecture: 'L1',
    launchDate: '2023-11-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'HIGH',
    actualComplexity: 'HIGH',
    estimatedWeeks: 12,
    integrationDuration: 14,
    engineersAssigned: 2,
    lessonsLearned: [
      'TON VM is unique and complex',
      'Workchains concept requires deep understanding',
      'Community is very active and helpful'
    ],
    timestamps: {
      released: '2023-11-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'No enterprise support yet.'
  },
  {
    chainName: 'Hedera',
    ticker: 'HBAR',
    status: 'SUPPORTED',
    family: 'Custom',
    architecture: 'L1',
    launchDate: '2022-01-01',
    hardwareSupport: ['Nano S Plus', 'Nano X', 'Stax', 'Flex'],
    initialComplexityEstimate: 'HIGH',
    actualComplexity: 'HIGH',
    estimatedWeeks: 10,
    integrationDuration: 12,
    lessonsLearned: [
      'Account creation requires payment - non-standard',
      'Memo field critical for exchanges',
      'Hashgraph consensus is different from blockchain'
    ],
    timestamps: {
      released: '2022-01-01',
      lastUpdated: '2024-01-01'
    },
    notes: 'App maintained by Blockydevs. Enterprise support coming soon.'
  },
];

/**
 * EVALUATIONS IN PROGRESS
 * 
 * Chains currently being evaluated or in development.
 * NOTE: Don't add chains here that are already in ledger-support.ts
 * This is for NEW chains not yet in any Ledger product.
 */
export const EVALUATIONS_IN_PROGRESS: IntegrationRecord[] = [
  // Add chains under active technical evaluation here
  // (Not yet supported anywhere in Ledger ecosystem)
];

/**
 * Get integration record by chain name
 */
export function getIntegrationRecord(chainName: string): IntegrationRecord | undefined {
  const normalized = chainName.toLowerCase().trim();
  
  // Check SUPPORTED chains first
  const supported = INTEGRATION_HISTORY.find(
    record => record.chainName.toLowerCase() === normalized
  );
  if (supported) return supported;
  
  // Check evaluations in progress
  const evaluation = EVALUATIONS_IN_PROGRESS.find(
    record => record.chainName.toLowerCase() === normalized
  );
  if (evaluation) return evaluation;
  
  return undefined;
}

/**
 * Check if chain is already supported
 */
export function isChainSupported(chainName: string): boolean {
  const record = getIntegrationRecord(chainName);
  return record?.status === 'SUPPORTED';
}

/**
 * Get similar past integrations
 */
export function getSimilarIntegrations(
  chainName: string,
  family?: ChainFamily,
  architecture?: string
): IntegrationRecord[] {
  const record = getIntegrationRecord(chainName);
  
  // If we have a record, find similar ones
  const similar = INTEGRATION_HISTORY.filter(integration => {
    // Same family
    if (family && integration.family === family) return true;
    // Same architecture
    if (architecture && integration.architecture === architecture) return true;
    // Same complexity
    if (record?.initialComplexityEstimate && 
        integration.initialComplexityEstimate === record.initialComplexityEstimate) {
      return true;
    }
    return false;
  });
  
  return similar.slice(0, 5); // Return top 5 similar
}

/**
 * Get lessons learned from similar integrations
 */
export function getLessonsLearned(chainName: string): string[] {
  const record = getIntegrationRecord(chainName);
  if (!record) return [];
  
  const similar = getSimilarIntegrations(
    chainName,
    record.family,
    record.architecture
  );
  
  const lessons: string[] = [];
  similar.forEach(integration => {
    if (integration.lessonsLearned) {
      lessons.push(...integration.lessonsLearned);
    }
  });
  
  return [...new Set(lessons)]; // Remove duplicates
}

/**
 * Get common blockers from similar integrations
 */
export function getCommonBlockers(chainName: string): string[] {
  const record = getIntegrationRecord(chainName);
  if (!record) return [];
  
  const similar = getSimilarIntegrations(
    chainName,
    record.family,
    record.architecture
  );
  
  const blockers: string[] = [];
  similar.forEach(integration => {
    if (integration.blockers) {
      blockers.push(...integration.blockers);
    }
  });
  
  return [...new Set(blockers)]; // Remove duplicates
}

/**
 * Calculate average integration time for complexity level
 */
export function getAverageIntegrationTime(
  complexity: 'LOW' | 'MEDIUM' | 'HIGH'
): number {
  const integrations = INTEGRATION_HISTORY.filter(
    i => i.actualComplexity === complexity && i.integrationDuration
  );
  
  if (integrations.length === 0) {
    // Default estimates if no data
    return complexity === 'LOW' ? 3.5 : complexity === 'MEDIUM' ? 7.5 : 12;
  }
  
  const totalWeeks = integrations.reduce(
    (sum, i) => sum + (i.integrationDuration || 0),
    0
  );
  
  return Math.round((totalWeeks / integrations.length) * 10) / 10; // Round to 1 decimal
}

/**
 * Get integration statistics
 */
export function getIntegrationStats() {
  const supported = INTEGRATION_HISTORY.filter(i => i.status === 'SUPPORTED');
  const inProgress = INTEGRATION_HISTORY.filter(i => i.status === 'IN_PROGRESS');
  const evaluation = EVALUATIONS_IN_PROGRESS.length;
  
  const byFamily = supported.reduce((acc, i) => {
    acc[i.family] = (acc[i.family] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const avgTimeByComplexity = {
    LOW: getAverageIntegrationTime('LOW'),
    MEDIUM: getAverageIntegrationTime('MEDIUM'),
    HIGH: getAverageIntegrationTime('HIGH')
  };
  
  return {
    totalSupported: supported.length,
    inProgress: inProgress.length,
    underEvaluation: evaluation,
    byFamily,
    avgTimeByComplexity
  };
}

