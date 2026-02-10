/**
 * ChainList.org API lookup for chain metadata
 * 
 * All lookups are OPTIONAL - graceful fallbacks to empty/default values
 * Never blocks the user flow
 */

export interface ChainInfo {
  chainId: number | null;
  name: string;
  shortName: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  } | null;
  rpc: string[];
  explorers: string[];
  icon?: string;
  infoUrl?: string;
  // Metadata
  source: 'chainlist' | 'manual' | 'fallback';
  fetchedAt?: string;
}

// Pre-populated common chains (fallback if API fails)
const COMMON_CHAINS: Record<string, Partial<ChainInfo>> = {
  'ethereum': { chainId: 1, shortName: 'eth', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 } },
  'polygon': { chainId: 137, shortName: 'matic', nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 } },
  'arbitrum': { chainId: 42161, shortName: 'arb1', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 } },
  'optimism': { chainId: 10, shortName: 'oeth', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 } },
  'base': { chainId: 8453, shortName: 'base', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 } },
  'avalanche': { chainId: 43114, shortName: 'avax', nativeCurrency: { name: 'Avalanche', symbol: 'AVAX', decimals: 18 } },
  'bsc': { chainId: 56, shortName: 'bnb', nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 } },
  'fantom': { chainId: 250, shortName: 'ftm', nativeCurrency: { name: 'Fantom', symbol: 'FTM', decimals: 18 } },
  'cronos': { chainId: 25, shortName: 'cro', nativeCurrency: { name: 'Cronos', symbol: 'CRO', decimals: 18 } },
  'linea': { chainId: 59144, shortName: 'linea', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 } },
  'scroll': { chainId: 534352, shortName: 'scr', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 } },
  'zksync': { chainId: 324, shortName: 'zksync', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 } },
  'mantle': { chainId: 5000, shortName: 'mantle', nativeCurrency: { name: 'Mantle', symbol: 'MNT', decimals: 18 } },
  'blast': { chainId: 81457, shortName: 'blast', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 } },
  'ronin': { chainId: 2020, shortName: 'ron', nativeCurrency: { name: 'Ronin', symbol: 'RON', decimals: 18 } },
  'kaia': { chainId: 8217, shortName: 'kaia', nativeCurrency: { name: 'KAIA', symbol: 'KAIA', decimals: 18 } },
  'sonic': { chainId: 146, shortName: 'sonic', nativeCurrency: { name: 'Sonic', symbol: 'S', decimals: 18 } },
  'monad': { chainId: null, shortName: 'monad', nativeCurrency: { name: 'Monad', symbol: 'MON', decimals: 18 } }, // Testnet only
  'berachain': { chainId: null, shortName: 'bera', nativeCurrency: { name: 'BERA', symbol: 'BERA', decimals: 18 } }, // Testnet
};

// In-memory cache
const cache: Map<string, ChainInfo> = new Map();

/**
 * Lookup chain info - NEVER throws, always returns something usable
 */
export async function lookupChain(chainName: string): Promise<ChainInfo> {
  const normalizedName = chainName.toLowerCase().trim();
  
  // Check cache first
  if (cache.has(normalizedName)) {
    return cache.get(normalizedName)!;
  }

  // Try local fallback first (instant)
  const localFallback = COMMON_CHAINS[normalizedName];
  if (localFallback) {
    const result: ChainInfo = {
      chainId: localFallback.chainId || null,
      name: chainName,
      shortName: localFallback.shortName || normalizedName,
      nativeCurrency: localFallback.nativeCurrency || null,
      rpc: [],
      explorers: [],
      source: 'fallback',
    };
    cache.set(normalizedName, result);
    return result;
  }

  // Try chainlist.org API (with timeout)
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000); // 3s timeout
    
    const response = await fetch('https://chainid.network/chains.json', {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    
    if (response.ok) {
      const chains = await response.json();
      const found = chains.find((c: any) => 
        c.name.toLowerCase().includes(normalizedName) ||
        c.shortName?.toLowerCase() === normalizedName ||
        c.chain?.toLowerCase() === normalizedName
      );
      
      if (found) {
        const result: ChainInfo = {
          chainId: found.chainId,
          name: found.name,
          shortName: found.shortName || normalizedName,
          nativeCurrency: found.nativeCurrency || null,
          rpc: (found.rpc || []).filter((r: string) => !r.includes('${') && !r.includes('INFURA')).slice(0, 3),
          explorers: (found.explorers || []).map((e: any) => e.url).slice(0, 2),
          icon: found.icon,
          infoUrl: found.infoURL,
          source: 'chainlist',
          fetchedAt: new Date().toISOString(),
        };
        cache.set(normalizedName, result);
        return result;
      }
    }
  } catch (e) {
    // Silently fail - we have fallbacks
    console.log(`ChainList lookup failed for ${chainName}, using fallback`);
  }

  // Final fallback - return minimal info
  const fallback: ChainInfo = {
    chainId: null,
    name: chainName,
    shortName: normalizedName,
    nativeCurrency: null,
    rpc: [],
    explorers: [],
    source: 'fallback',
  };
  cache.set(normalizedName, fallback);
  return fallback;
}

/**
 * Lookup by chain ID - useful when user knows the ID
 */
export async function lookupByChainId(chainId: number): Promise<ChainInfo | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    
    const response = await fetch('https://chainid.network/chains.json', {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    
    if (response.ok) {
      const chains = await response.json();
      const found = chains.find((c: any) => c.chainId === chainId);
      
      if (found) {
        return {
          chainId: found.chainId,
          name: found.name,
          shortName: found.shortName || '',
          nativeCurrency: found.nativeCurrency || null,
          rpc: (found.rpc || []).filter((r: string) => !r.includes('${') && !r.includes('INFURA')).slice(0, 3),
          explorers: (found.explorers || []).map((e: any) => e.url).slice(0, 2),
          icon: found.icon,
          infoUrl: found.infoURL,
          source: 'chainlist',
          fetchedAt: new Date().toISOString(),
        };
      }
    }
  } catch (e) {
    console.log(`ChainList lookup failed for chainId ${chainId}`);
  }
  
  return null;
}

/**
 * Get all supported chain IDs (for validation)
 */
export function getKnownChainIds(): number[] {
  return Object.values(COMMON_CHAINS)
    .map(c => c.chainId)
    .filter((id): id is number => id !== null);
}

/**
 * Check if a chain name is known locally
 */
export function isKnownChain(chainName: string): boolean {
  return chainName.toLowerCase().trim() in COMMON_CHAINS;
}

