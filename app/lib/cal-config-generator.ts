/**
 * CAL CONFIG GENERATOR
 * 
 * For EVM and Cosmos-based chains, generate the configuration
 * needed to create a PR to Ledger's Crypto Asset List (CAL)
 * 
 * EVM chains = ticker + chainId + RPC
 * Cosmos chains = ticker + prefix + denom
 */

export interface EVMChainConfig {
  type: 'EVM';
  ticker: string;
  name: string;
  chainId: number;
  rpcUrl: string;
  explorerUrl?: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  iconUrl?: string;
  testnet?: boolean;
}

export interface CosmosChainConfig {
  type: 'Cosmos';
  ticker: string;
  name: string;
  chainId: string; // e.g., "cosmoshub-4"
  bech32Prefix: string; // e.g., "cosmos"
  denom: string; // e.g., "uatom"
  coinType: number; // e.g., 118
  rpcUrl?: string;
  restUrl?: string;
  explorerUrl?: string;
  iconUrl?: string;
  gasPrice?: string;
}

export type ChainConfig = EVMChainConfig | CosmosChainConfig;

/**
 * PRE-CONFIGURED EVM CHAINS
 * Ready for instant CAL PR
 */
export const EVM_CONFIGS: EVMChainConfig[] = [
  {
    type: 'EVM',
    ticker: 'ETH',
    name: 'Ethereum',
    chainId: 1,
    rpcUrl: 'https://mainnet.infura.io/v3/',
    explorerUrl: 'https://etherscan.io',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'MATIC',
    name: 'Polygon',
    chainId: 137,
    rpcUrl: 'https://polygon-rpc.com',
    explorerUrl: 'https://polygonscan.com',
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'ARB',
    name: 'Arbitrum One',
    chainId: 42161,
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    explorerUrl: 'https://arbiscan.io',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'OP',
    name: 'Optimism',
    chainId: 10,
    rpcUrl: 'https://mainnet.optimism.io',
    explorerUrl: 'https://optimistic.etherscan.io',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'BASE',
    name: 'Base',
    chainId: 8453,
    rpcUrl: 'https://mainnet.base.org',
    explorerUrl: 'https://basescan.org',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'BNB',
    name: 'BNB Smart Chain',
    chainId: 56,
    rpcUrl: 'https://bsc-dataseed.binance.org',
    explorerUrl: 'https://bscscan.com',
    nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'AVAX',
    name: 'Avalanche C-Chain',
    chainId: 43114,
    rpcUrl: 'https://api.avax.network/ext/bc/C/rpc',
    explorerUrl: 'https://snowtrace.io',
    nativeCurrency: { name: 'Avalanche', symbol: 'AVAX', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'FTM',
    name: 'Fantom',
    chainId: 250,
    rpcUrl: 'https://rpc.ftm.tools',
    explorerUrl: 'https://ftmscan.com',
    nativeCurrency: { name: 'Fantom', symbol: 'FTM', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'CELO',
    name: 'Celo',
    chainId: 42220,
    rpcUrl: 'https://forno.celo.org',
    explorerUrl: 'https://celoscan.io',
    nativeCurrency: { name: 'Celo', symbol: 'CELO', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'LINEA',
    name: 'Linea',
    chainId: 59144,
    rpcUrl: 'https://rpc.linea.build',
    explorerUrl: 'https://lineascan.build',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'SCROLL',
    name: 'Scroll',
    chainId: 534352,
    rpcUrl: 'https://rpc.scroll.io',
    explorerUrl: 'https://scrollscan.com',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'ZKSYNC',
    name: 'zkSync Era',
    chainId: 324,
    rpcUrl: 'https://mainnet.era.zksync.io',
    explorerUrl: 'https://explorer.zksync.io',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  },
  // New chains from calendar
  {
    type: 'EVM',
    ticker: 'HYPE',
    name: 'HyperEVM',
    chainId: 999, // Placeholder - need real chainId
    rpcUrl: 'https://rpc.hyperliquid.xyz',
    explorerUrl: 'https://explorer.hyperliquid.xyz',
    nativeCurrency: { name: 'HYPE', symbol: 'HYPE', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'SOMNIA',
    name: 'Somnia',
    chainId: 50311, // Placeholder
    rpcUrl: 'https://rpc.somnia.network',
    explorerUrl: 'https://explorer.somnia.network',
    nativeCurrency: { name: 'STT', symbol: 'STT', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: '0G',
    name: '0G Network',
    chainId: 16600, // Placeholder
    rpcUrl: 'https://rpc.0g.ai',
    explorerUrl: 'https://explorer.0g.ai',
    nativeCurrency: { name: '0G', symbol: '0G', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'XTZ',
    name: 'Etherlink',
    chainId: 42793,
    rpcUrl: 'https://node.mainnet.etherlink.com',
    explorerUrl: 'https://explorer.etherlink.com',
    nativeCurrency: { name: 'XTZ', symbol: 'XTZ', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'SEI',
    name: 'Sei EVM',
    chainId: 1329,
    rpcUrl: 'https://evm-rpc.sei-apis.com',
    explorerUrl: 'https://seitrace.com',
    nativeCurrency: { name: 'SEI', symbol: 'SEI', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'MONAD',
    name: 'Monad',
    chainId: 41454, // Placeholder - mainnet TBD
    rpcUrl: 'https://rpc.monad.xyz',
    explorerUrl: 'https://explorer.monad.xyz',
    nativeCurrency: { name: 'MON', symbol: 'MON', decimals: 18 },
  },
  {
    type: 'EVM',
    ticker: 'RON',
    name: 'Ronin',
    chainId: 2020,
    rpcUrl: 'https://api.roninchain.com/rpc',
    explorerUrl: 'https://app.roninchain.com',
    nativeCurrency: { name: 'RON', symbol: 'RON', decimals: 18 },
  },
];

/**
 * PRE-CONFIGURED COSMOS CHAINS
 * Ready for instant CAL PR
 */
export const COSMOS_CONFIGS: CosmosChainConfig[] = [
  {
    type: 'Cosmos',
    ticker: 'ATOM',
    name: 'Cosmos Hub',
    chainId: 'cosmoshub-4',
    bech32Prefix: 'cosmos',
    denom: 'uatom',
    coinType: 118,
    rpcUrl: 'https://rpc.cosmos.network',
    restUrl: 'https://api.cosmos.network',
    explorerUrl: 'https://www.mintscan.io/cosmos',
    gasPrice: '0.025uatom',
  },
  {
    type: 'Cosmos',
    ticker: 'OSMO',
    name: 'Osmosis',
    chainId: 'osmosis-1',
    bech32Prefix: 'osmo',
    denom: 'uosmo',
    coinType: 118,
    rpcUrl: 'https://rpc.osmosis.zone',
    restUrl: 'https://lcd.osmosis.zone',
    explorerUrl: 'https://www.mintscan.io/osmosis',
    gasPrice: '0.0025uosmo',
  },
  {
    type: 'Cosmos',
    ticker: 'JUNO',
    name: 'Juno',
    chainId: 'juno-1',
    bech32Prefix: 'juno',
    denom: 'ujuno',
    coinType: 118,
    rpcUrl: 'https://rpc-juno.itastakers.com',
    explorerUrl: 'https://www.mintscan.io/juno',
    gasPrice: '0.075ujuno',
  },
  {
    type: 'Cosmos',
    ticker: 'AKT',
    name: 'Akash',
    chainId: 'akashnet-2',
    bech32Prefix: 'akash',
    denom: 'uakt',
    coinType: 118,
    explorerUrl: 'https://www.mintscan.io/akash',
  },
  {
    type: 'Cosmos',
    ticker: 'INJ',
    name: 'Injective',
    chainId: 'injective-1',
    bech32Prefix: 'inj',
    denom: 'inj',
    coinType: 60, // Uses Ethereum derivation
    rpcUrl: 'https://sentry.tm.injective.network:443',
    explorerUrl: 'https://explorer.injective.network',
  },
  {
    type: 'Cosmos',
    ticker: 'SEI',
    name: 'Sei Network',
    chainId: 'pacific-1',
    bech32Prefix: 'sei',
    denom: 'usei',
    coinType: 118,
    rpcUrl: 'https://rpc.sei-apis.com',
    explorerUrl: 'https://www.seiscan.app',
  },
  {
    type: 'Cosmos',
    ticker: 'DYDX',
    name: 'dYdX',
    chainId: 'dydx-mainnet-1',
    bech32Prefix: 'dydx',
    denom: 'adydx',
    coinType: 118,
    explorerUrl: 'https://www.mintscan.io/dydx',
  },
  {
    type: 'Cosmos',
    ticker: 'TIA',
    name: 'Celestia',
    chainId: 'celestia',
    bech32Prefix: 'celestia',
    denom: 'utia',
    coinType: 118,
    explorerUrl: 'https://www.mintscan.io/celestia',
  },
  {
    type: 'Cosmos',
    ticker: 'AXELAR',
    name: 'Axelar',
    chainId: 'axelar-dojo-1',
    bech32Prefix: 'axelar',
    denom: 'uaxl',
    coinType: 118,
    explorerUrl: 'https://www.mintscan.io/axelar',
  },
];

/**
 * Generate CAL config JSON for EVM chain
 */
export function generateEVMConfig(config: EVMChainConfig): string {
  const calConfig = {
    id: config.ticker.toLowerCase(),
    type: 'evm',
    blockchain_name: config.name,
    chain_id: config.chainId,
    currency_id: config.ticker.toLowerCase(),
    ticker: config.ticker,
    scheme: 'ethereum',
    color: '#627EEA', // Default ETH blue
    units: [
      {
        name: config.nativeCurrency.name,
        code: config.nativeCurrency.symbol,
        magnitude: config.nativeCurrency.decimals,
      }
    ],
    family: 'evm',
    rpc_node: {
      url: config.rpcUrl,
    },
    explorer: config.explorerUrl ? {
      url: config.explorerUrl,
      tx_path: '/tx/',
      address_path: '/address/',
    } : undefined,
  };

  return JSON.stringify(calConfig, null, 2);
}

/**
 * Generate CAL config JSON for Cosmos chain
 */
export function generateCosmosConfig(config: CosmosChainConfig): string {
  const calConfig = {
    id: config.ticker.toLowerCase(),
    type: 'cosmos',
    blockchain_name: config.name,
    chain_id: config.chainId,
    currency_id: config.ticker.toLowerCase(),
    ticker: config.ticker,
    scheme: 'cosmos',
    color: '#2E3148', // Default Cosmos color
    units: [
      {
        name: config.name,
        code: config.ticker,
        magnitude: 6, // Most Cosmos chains use 6 decimals
      }
    ],
    family: 'cosmos',
    bech32_prefix: config.bech32Prefix,
    denom: config.denom,
    coin_type: config.coinType,
    rpc_node: config.rpcUrl ? { url: config.rpcUrl } : undefined,
    rest_node: config.restUrl ? { url: config.restUrl } : undefined,
    explorer: config.explorerUrl ? {
      url: config.explorerUrl,
      tx_path: '/txs/',
      address_path: '/account/',
    } : undefined,
    gas_price: config.gasPrice,
  };

  return JSON.stringify(calConfig, null, 2);
}

/**
 * Get config by ticker
 */
export function getConfigByTicker(ticker: string): ChainConfig | undefined {
  const normalizedTicker = ticker.toUpperCase();
  return (
    EVM_CONFIGS.find(c => c.ticker === normalizedTicker) ||
    COSMOS_CONFIGS.find(c => c.ticker === normalizedTicker)
  );
}

/**
 * Check if chain is simple EVM (just needs CAL config)
 */
export function isSimpleEVM(chainName: string): boolean {
  const evmNames = EVM_CONFIGS.map(c => c.name.toLowerCase());
  return evmNames.includes(chainName.toLowerCase());
}

/**
 * Check if chain is Cosmos-based
 */
export function isCosmosChain(chainName: string): boolean {
  const cosmosNames = COSMOS_CONFIGS.map(c => c.name.toLowerCase());
  return cosmosNames.includes(chainName.toLowerCase());
}

/**
 * Generate GitHub PR description for CAL update
 */
export function generatePRDescription(config: ChainConfig): string {
  if (config.type === 'EVM') {
    return `## Add ${config.name} (${config.ticker}) to CAL

### Chain Details
- **Type:** EVM-compatible
- **Chain ID:** ${config.chainId}
- **Native Currency:** ${config.nativeCurrency.symbol} (${config.nativeCurrency.decimals} decimals)
- **Explorer:** ${config.explorerUrl || 'N/A'}

### Integration Scope
- [ ] Native coin support
- [ ] Token support (ERC-20)
- [ ] NFT support (ERC-721/1155)

### Testing
- [ ] Send/Receive tested
- [ ] Transaction signing verified
- [ ] Explorer links working

### Related
- JIRA Ticket: LIVE-XXXXX
- Tech Assessment: [Link]
`;
  } else {
    return `## Add ${config.name} (${config.ticker}) to CAL

### Chain Details
- **Type:** Cosmos SDK
- **Chain ID:** ${config.chainId}
- **Bech32 Prefix:** ${config.bech32Prefix}
- **Denom:** ${config.denom}
- **Coin Type:** ${config.coinType}
- **Explorer:** ${config.explorerUrl || 'N/A'}

### Integration Scope
- [ ] Native coin support
- [ ] IBC transfers
- [ ] Staking support

### Testing
- [ ] Send/Receive tested
- [ ] Transaction signing verified
- [ ] Explorer links working

### Related
- JIRA Ticket: LIVE-XXXXX
- Tech Assessment: [Link]
`;
  }
}

/**
 * Get all available configs
 */
export function getAllConfigs(): ChainConfig[] {
  return [...EVM_CONFIGS, ...COSMOS_CONFIGS];
}

/**
 * Get chains that need CAL config only (XS effort)
 */
export function getSimpleIntegrationChains(): string[] {
  return [...EVM_CONFIGS.map(c => c.name), ...COSMOS_CONFIGS.map(c => c.name)];
}

