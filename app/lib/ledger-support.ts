/**
 * LEDGER SUPPORT DATA
 * 
 * Official blockchain support status across Ledger products.
 * Source: Internal Ledger documentation (2024)
 */

export type WalletSupport = 'yes' | 'feature-flagged' | 'no';
export type Category = 'L1' | 'L1 EVM' | 'EVM' | 'EVM L2' | 'Cosmos based' | 'Bitcoin based' | 'Ethermint' | 'L1 POW' | 'Other';

export interface LedgerChainSupport {
  category: Category;
  ledgerWallet: WalletSupport;
  deviceApp: boolean;
  enterprise: 'yes' | 'no' | 'soon' | null;
}

// Complete list of supported chains from Ledger internal docs
export const LEDGER_CHAINS: Record<string, LedgerChainSupport> = {
  // L1 Chains
  'Algorand': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: 'no' },
  'Aptos': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: 'no' },
  'Bitcoin': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Cardano': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Casper': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Ethereum': { category: 'L1 EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Filecoin': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: 'no' },
  'Hedera': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: 'soon' },
  'Kaspa': { category: 'L1 POW', ledgerWallet: 'yes', deviceApp: true, enterprise: 'no' },
  'Mina': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'MultiversX': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Polkadot': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Ripple': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Solana': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Stacks': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Stellar': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Sui': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Ton': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: 'no' },
  'Tron': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Vechain': { category: 'L1', ledgerWallet: 'yes', deviceApp: true, enterprise: 'no' },

  // EVM Chains
  'Arbitrum': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Astar': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Avalanche C-Chain': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Base': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Binance Smart Chain': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Bittorent': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Blast': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Boba': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Celo': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Cronos': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Energy Web': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Ethereum Classic': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Fantom': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Flare': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'HyperEVM': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Linea': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Lukso': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Metis': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Monad': { category: 'EVM L2', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Moonbeam': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Moonriver': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Neon EVM': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Optimism': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Polygon': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Polygon zkEVM': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Rootstock': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Scroll': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Somnia': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Songbird': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Sonic': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Syscoin': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Telos': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'ZKsync': { category: 'EVM', ledgerWallet: 'yes', deviceApp: true, enterprise: null },

  // Feature Flagged (Beta/Testing)
  'Berachain': { category: 'EVM', ledgerWallet: 'feature-flagged', deviceApp: true, enterprise: null },
  'CoreDAO': { category: 'EVM', ledgerWallet: 'feature-flagged', deviceApp: true, enterprise: null },
  'Etherlink': { category: 'EVM', ledgerWallet: 'feature-flagged', deviceApp: true, enterprise: null },
  'Evmos': { category: 'EVM', ledgerWallet: 'feature-flagged', deviceApp: true, enterprise: null },
  'Kaia': { category: 'EVM', ledgerWallet: 'feature-flagged', deviceApp: true, enterprise: null },
  'Sei': { category: 'Cosmos based', ledgerWallet: 'feature-flagged', deviceApp: true, enterprise: 'yes' },

  // Cosmos Based
  'Axelar': { category: 'Cosmos based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Babylon': { category: 'Cosmos based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Coreum': { category: 'Cosmos based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Cosmos Hub': { category: 'Cosmos based', ledgerWallet: 'yes', deviceApp: true, enterprise: 'no' },
  'Cronos POS Chain': { category: 'Cosmos based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'dYdX': { category: 'Cosmos based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Injective': { category: 'Ethermint', ledgerWallet: 'yes', deviceApp: true, enterprise: 'no' },
  'Mantra': { category: 'Cosmos based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Onomy': { category: 'Cosmos based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Osmosis': { category: 'Cosmos based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Persistence': { category: 'Cosmos based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Quicksilver': { category: 'Cosmos based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Xion': { category: 'Cosmos based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Zenrock': { category: 'Cosmos based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },

  // Bitcoin Based
  'Bitcoin Cash': { category: 'Bitcoin based', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Bitcoin Gold': { category: 'Bitcoin based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Dash': { category: 'Bitcoin based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'DigiByte': { category: 'Bitcoin based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Dogecoin': { category: 'Bitcoin based', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Horizen': { category: 'Bitcoin based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Komodo': { category: 'Bitcoin based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Litecoin': { category: 'Bitcoin based', ledgerWallet: 'yes', deviceApp: true, enterprise: 'yes' },
  'Qtum': { category: 'Bitcoin based', ledgerWallet: 'yes', deviceApp: true, enterprise: null },

  // Other
  'Decred': { category: 'Other', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'ICON': { category: 'Other', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Internet Computer': { category: 'Other', ledgerWallet: 'yes', deviceApp: true, enterprise: 'no' },
  'NEAR': { category: 'Other', ledgerWallet: 'yes', deviceApp: true, enterprise: 'no' },
  'Tezos': { category: 'Other', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
  'Zcash': { category: 'Other', ledgerWallet: 'yes', deviceApp: true, enterprise: null },
};

// Statistics calculated from the data
export const LEDGER_STATS = {
  totalChains: Object.keys(LEDGER_CHAINS).length,
  ledgerWalletSupported: Object.values(LEDGER_CHAINS).filter(c => c.ledgerWallet === 'yes').length,
  featureFlagged: Object.values(LEDGER_CHAINS).filter(c => c.ledgerWallet === 'feature-flagged').length,
  deviceAppSupported: Object.values(LEDGER_CHAINS).filter(c => c.deviceApp).length,
  enterpriseSupported: Object.values(LEDGER_CHAINS).filter(c => c.enterprise === 'yes').length,
  enterpriseSoon: Object.values(LEDGER_CHAINS).filter(c => c.enterprise === 'soon').length,
};

// Category counts
export const CATEGORY_COUNTS = {
  'L1': Object.values(LEDGER_CHAINS).filter(c => c.category === 'L1' || c.category === 'L1 EVM' || c.category === 'L1 POW').length,
  'EVM': Object.values(LEDGER_CHAINS).filter(c => c.category === 'EVM' || c.category === 'EVM L2' || c.category === 'L1 EVM').length,
  'Cosmos': Object.values(LEDGER_CHAINS).filter(c => c.category === 'Cosmos based' || c.category === 'Ethermint').length,
  'Bitcoin': Object.values(LEDGER_CHAINS).filter(c => c.category === 'Bitcoin based').length,
};

// Get chain support info
export function getChainSupport(chainName: string): LedgerChainSupport | null {
  // Direct match
  if (LEDGER_CHAINS[chainName]) {
    return LEDGER_CHAINS[chainName];
  }
  
  // Case-insensitive match
  const normalizedName = chainName.toLowerCase();
  for (const [name, support] of Object.entries(LEDGER_CHAINS)) {
    if (name.toLowerCase() === normalizedName) {
      return support;
    }
    // Partial match
    if (name.toLowerCase().includes(normalizedName) || normalizedName.includes(name.toLowerCase())) {
      return support;
    }
  }
  
  // Common aliases
  const aliases: Record<string, string> = {
    'eth': 'Ethereum',
    'btc': 'Bitcoin',
    'sol': 'Solana',
    'matic': 'Polygon',
    'avax': 'Avalanche C-Chain',
    'bnb': 'Binance Smart Chain',
    'bsc': 'Binance Smart Chain',
    'arb': 'Arbitrum',
    'op': 'Optimism',
    'atom': 'Cosmos Hub',
    'dot': 'Polkadot',
    'ada': 'Cardano',
    'xrp': 'Ripple',
    'ltc': 'Litecoin',
    'doge': 'Dogecoin',
    'xlm': 'Stellar',
    'algo': 'Algorand',
    'near': 'NEAR',
    'ftm': 'Fantom',
    'cro': 'Cronos',
    'klaytn': 'Kaia',
    'finschia': 'Kaia',
    'zencash': 'Horizen',
  };
  
  const aliasMatch = aliases[normalizedName];
  if (aliasMatch && LEDGER_CHAINS[aliasMatch]) {
    return LEDGER_CHAINS[aliasMatch];
  }
  
  return null;
}

// Get support status label
export function getSupportLabel(support: LedgerChainSupport): string {
  if (support.ledgerWallet === 'yes' && support.enterprise === 'yes') {
    return 'Full Support + Enterprise';
  }
  if (support.ledgerWallet === 'yes') {
    return 'Ledger Live';
  }
  if (support.ledgerWallet === 'feature-flagged') {
    return 'Beta (Feature Flagged)';
  }
  if (support.deviceApp) {
    return 'Device App Only';
  }
  return 'Not Supported';
}

// Get chains by category
export function getChainsByCategory(category: Category): string[] {
  return Object.entries(LEDGER_CHAINS)
    .filter(([_, support]) => support.category === category)
    .map(([name]) => name);
}

// Get enterprise chains
export function getEnterpriseChains(): string[] {
  return Object.entries(LEDGER_CHAINS)
    .filter(([_, support]) => support.enterprise === 'yes')
    .map(([name]) => name);
}

// Get feature flagged chains (upcoming)
export function getFeatureFlaggedChains(): string[] {
  return Object.entries(LEDGER_CHAINS)
    .filter(([_, support]) => support.ledgerWallet === 'feature-flagged')
    .map(([name]) => name);
}

// Check if chain is supported
export function isSupported(chainName: string): boolean {
  const support = getChainSupport(chainName);
  return support !== null && (support.ledgerWallet === 'yes' || support.ledgerWallet === 'feature-flagged');
}

// Get all chain names
export function getAllChainNames(): string[] {
  return Object.keys(LEDGER_CHAINS).sort();
}
