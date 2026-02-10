/**
 * CHAIN PROFILES
 *
 * Richer metadata for each blockchain: phase, market data, chain family,
 * smart contract language, documentation, and history. Used to enrich
 * pipeline, ledger-support, and assessment views.
 *
 * Populate over time from Confluence, ChainList, DeFiLlama, or manual updates.
 */

export type ChainPhase = 'mainnet' | 'testnet' | 'devnet' | 'upcoming' | 'deprecated' | 'unknown';

export type ChainFamily =
  | 'EVM'
  | 'EVM L2'
  | 'Cosmos'
  | 'Alt L1'
  | 'Move'
  | 'Substrate'
  | 'Bitcoin-like'
  | 'Solana VM'
  | 'ZK / Cairo'
  | 'Other';

export interface ChainProfile {
  chainName: string;
  /** Mainnet, testnet, upcoming, etc. */
  phase: ChainPhase;
  /** Human-readable (e.g. "~2.5M MAU") */
  activeUsers?: string;
  /** USD if available */
  marketCap?: number;
  /** TVL USD if available */
  tvl?: number;
  /** EVM, Cosmos, Alt L1, Move, etc. */
  chainFamily: ChainFamily;
  /** e.g. Solidity, Rust, Move, Clarity */
  smartContractLanguage?: string;
  /** Brief history / launch / milestones */
  history?: string;
  /** Official docs and key links */
  documentation?: string[];
  /** Ticker symbol */
  ticker?: string;
  /** Explorer URL */
  explorerUrl?: string;
  /** GitHub org/repo or docs repo */
  github?: string;
  /** Last time this profile was updated */
  lastUpdated?: string;
}

const normalizeName = (name: string) => name.toLowerCase().trim().replace(/\s+/g, ' ');

/**
 * Rich profiles keyed by normalized chain name.
 * Add or update entries to give every blockchain a richer profile.
 */
export const CHAIN_PROFILES: Record<string, Partial<ChainProfile>> = {
  ethereum: {
    chainName: 'Ethereum',
    phase: 'mainnet',
    activeUsers: '~50M+',
    marketCap: 400_000_000_000,
    chainFamily: 'EVM',
    smartContractLanguage: 'Solidity',
    history: 'Launched 2015. L1 EVM, proof-of-stake since Merge.',
    documentation: ['https://ethereum.org/developers', 'https://docs.ethereum.org'],
    ticker: 'ETH',
    explorerUrl: 'https://etherscan.io',
    github: 'https://github.com/ethereum',
    lastUpdated: '2026-02-10',
  },
  solana: {
    chainName: 'Solana',
    phase: 'mainnet',
    activeUsers: '~30M+',
    marketCap: 80_000_000_000,
    chainFamily: 'Solana VM',
    smartContractLanguage: 'Rust (Anchor)',
    history: 'Launched 2020. High-throughput L1, SPL tokens.',
    documentation: ['https://docs.solana.com', 'https://solana.com/developers'],
    ticker: 'SOL',
    explorerUrl: 'https://explorer.solana.com',
    github: 'https://github.com/solana-labs',
    lastUpdated: '2026-02-10',
  },
  'cosmos hub': {
    chainName: 'Cosmos Hub',
    phase: 'mainnet',
    marketCap: 3_000_000_000,
    chainFamily: 'Cosmos',
    smartContractLanguage: 'Go (Cosmos SDK)',
    history: 'Launched 2019. IBC hub, Cosmos SDK reference.',
    documentation: ['https://docs.cosmos.network', 'https://hub.cosmos.network'],
    ticker: 'ATOM',
    explorerUrl: 'https://www.mintscan.io/cosmos',
    github: 'https://github.com/cosmos',
    lastUpdated: '2026-02-10',
  },
  monad: {
    chainName: 'Monad',
    phase: 'mainnet',
    chainFamily: 'EVM',
    smartContractLanguage: 'Solidity',
    history: 'EVM L1 with parallel execution. Day One Ledger support.',
    documentation: ['https://docs.monad.xyz'],
    ticker: 'MON',
    github: 'https://github.com/monad-labs',
    lastUpdated: '2026-02-10',
  },
  berachain: {
    chainName: 'Berachain',
    phase: 'mainnet',
    chainFamily: 'EVM',
    smartContractLanguage: 'Solidity',
    history: 'EVM L1, Proof-of-Liquidity. Under feature flag on Ledger.',
    documentation: ['https://docs.berachain.com'],
    ticker: 'BERA',
    github: 'https://github.com/berachain',
    lastUpdated: '2026-02-10',
  },
  aleo: {
    chainName: 'ALEO',
    phase: 'mainnet',
    chainFamily: 'Other',
    smartContractLanguage: 'Leo',
    history: 'Privacy L1, ZK proofs, Pasta curves. Complex integration in progress.',
    documentation: ['https://developer.aleo.org'],
    ticker: 'ALEO',
    github: 'https://github.com/AleoHQ',
    lastUpdated: '2026-02-10',
  },
  zcash: {
    chainName: 'Zcash',
    phase: 'mainnet',
    chainFamily: 'Bitcoin-like',
    smartContractLanguage: 'N/A (UTXO)',
    history: 'Privacy coin, shielded transactions. Rust rebuild for shielded features on Ledger.',
    documentation: ['https://zcash.readthedocs.io'],
    ticker: 'ZEC',
    github: 'https://github.com/zcash',
    lastUpdated: '2026-02-10',
  },
  aptos: {
    chainName: 'Aptos',
    phase: 'mainnet',
    marketCap: 5_000_000_000,
    chainFamily: 'Move',
    smartContractLanguage: 'Move',
    history: 'Move-based L1, launched 2022.',
    documentation: ['https://aptos.dev'],
    ticker: 'APT',
    explorerUrl: 'https://explorer.aptoslabs.com',
    github: 'https://github.com/aptos-labs',
    lastUpdated: '2026-02-10',
  },
  sui: {
    chainName: 'Sui',
    phase: 'mainnet',
    marketCap: 8_000_000_000,
    chainFamily: 'Move',
    smartContractLanguage: 'Move',
    history: 'Move-based L1, object-centric model.',
    documentation: ['https://docs.sui.io'],
    ticker: 'SUI',
    explorerUrl: 'https://suiexplorer.com',
    github: 'https://github.com/MystenLabs',
    lastUpdated: '2026-02-10',
  },
  polygon: {
    chainName: 'Polygon',
    phase: 'mainnet',
    marketCap: 6_000_000_000,
    chainFamily: 'EVM L2',
    smartContractLanguage: 'Solidity',
    history: 'EVM L2 / sidechain. Mature tooling.',
    documentation: ['https://wiki.polygon.technology'],
    ticker: 'MATIC',
    explorerUrl: 'https://polygonscan.com',
    github: 'https://github.com/maticnetwork',
    lastUpdated: '2026-02-10',
  },
  arbitrum: {
    chainName: 'Arbitrum',
    phase: 'mainnet',
    chainFamily: 'EVM L2',
    smartContractLanguage: 'Solidity',
    history: 'EVM L2 rollup. High TVL.',
    documentation: ['https://docs.arbitrum.io'],
    ticker: 'ETH',
    explorerUrl: 'https://arbiscan.io',
    github: 'https://github.com/OffchainLabs',
    lastUpdated: '2026-02-10',
  },
  osmosis: {
    chainName: 'Osmosis',
    phase: 'mainnet',
    chainFamily: 'Cosmos',
    smartContractLanguage: 'Go (Cosmos SDK)',
    history: 'Cosmos DEX chain, IBC-native.',
    documentation: ['https://docs.osmosis.zone'],
    ticker: 'OSMO',
    explorerUrl: 'https://www.mintscan.io/osmosis',
    github: 'https://github.com/osmosis-labs',
    lastUpdated: '2026-02-10',
  },
  starknet: {
    chainName: 'Starknet',
    phase: 'mainnet',
    chainFamily: 'ZK / Cairo',
    smartContractLanguage: 'Cairo',
    history: 'ZK rollup L2, Cairo VM.',
    documentation: ['https://docs.starknet.io'],
    ticker: 'STRK',
    explorerUrl: 'https://starkscan.co',
    github: 'https://github.com/starkware-libs',
    lastUpdated: '2026-02-10',
  },
  bitcoin: {
    chainName: 'Bitcoin',
    phase: 'mainnet',
    marketCap: 1_200_000_000_000,
    chainFamily: 'Bitcoin-like',
    smartContractLanguage: 'N/A (UTXO), Script',
    history: 'First blockchain, UTXO model.',
    documentation: ['https://developer.bitcoin.org'],
    ticker: 'BTC',
    explorerUrl: 'https://mempool.space',
    github: 'https://github.com/bitcoin',
    lastUpdated: '2026-02-10',
  },
  hemi: {
    chainName: 'Hemi',
    phase: 'mainnet',
    chainFamily: 'Bitcoin-like',
    history: 'Bitcoin L2. Under tech assessment.',
    documentation: [],
    lastUpdated: '2026-02-10',
  },
  theta: {
    chainName: 'Theta',
    phase: 'mainnet',
    chainFamily: 'Alt L1',
    smartContractLanguage: 'Solidity',
    history: 'Video streaming / CDN blockchain. Tech assessment in progress.',
    documentation: ['https://docs.thetatoken.org'],
    ticker: 'THETA',
    lastUpdated: '2026-02-10',
  },
  rialo: {
    chainName: 'Rialo',
    phase: 'mainnet',
    chainFamily: 'EVM',
    smartContractLanguage: 'Solidity',
    history: 'Tech assessment completed. Scope: Send & receive, Token support, Swap, Staking, LES Support.',
    documentation: [],
    lastUpdated: '2026-02-10',
  },
  midnight: {
    chainName: 'Midnight',
    phase: 'upcoming',
    chainFamily: 'Other',
    smartContractLanguage: 'TypeScript (DAPPs), Dust',
    history: 'Cardano sidechain with ZK privacy. Needs assessment.',
    documentation: ['https://docs.midnight.network'],
    github: 'https://github.com/MidnightProtocol',
    lastUpdated: '2026-02-10',
  },
  ronin: {
    chainName: 'Ronin',
    phase: 'mainnet',
    chainFamily: 'EVM',
    smartContractLanguage: 'Solidity',
    history: 'Gaming EVM (Axie Infinity). EVM – needs CAL update.',
    documentation: ['https://docs.roninchain.com'],
    ticker: 'RON',
    lastUpdated: '2026-02-10',
  },
  pharos: {
    chainName: 'Pharos',
    phase: 'upcoming',
    chainFamily: 'EVM',
    smartContractLanguage: 'Solidity',
    history: 'Needs assessment.',
    documentation: [],
    lastUpdated: '2026-02-10',
  },
  zetachain: {
    chainName: 'Zetachain',
    phase: 'mainnet',
    chainFamily: 'Cosmos',
    smartContractLanguage: 'Go (Cosmos SDK)',
    history: 'Omnichain interoperability. Under tech assessment.',
    documentation: ['https://www.zetachain.com/docs'],
    ticker: 'ZETA',
    lastUpdated: '2026-02-10',
  },
};


/**
 * Get rich profile for a chain by name (case-insensitive, trimmed).
 */
export function getChainProfile(chainName: string): Partial<ChainProfile> | null {
  const key = normalizeName(chainName);
  if (CHAIN_PROFILES[key]) return CHAIN_PROFILES[key] as ChainProfile;

  const partial = Object.keys(CHAIN_PROFILES).find(
    (k) => k.includes(key) || key.includes(k)
  );
  return partial ? (CHAIN_PROFILES[partial] as ChainProfile) : null;
}

/**
 * Get all known chain profile keys (normalized names).
 */
export function getChainProfileKeys(): string[] {
  return Object.keys(CHAIN_PROFILES);
}
