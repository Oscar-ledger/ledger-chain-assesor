/**
 * WEB SEARCH SERVICE
 * 
 * Searches for real-time information about blockchain chains
 * Used to enrich assessments with latest news, updates, and technical details
 */

export interface WebSearchResult {
  title: string;
  snippet: string;
  url: string;
  source?: string;
}

export interface ChainWebData {
  chainName: string;
  searchedAt: string;
  
  // Basic info
  description?: string;
  website?: string;
  documentation?: string;
  github?: string;
  
  // Technical details found
  consensus?: string;
  vmType?: string;
  tokenStandard?: string;
  mainnetStatus?: 'live' | 'testnet' | 'upcoming' | 'unknown';
  launchDate?: string;
  
  // Market data
  marketCap?: string;
  tvl?: string;
  recentNews?: string[];
  
  // Integration relevance
  existingWalletSupport?: string[];
  competitorSupport?: string[];
  
  // Raw search results
  searchResults: WebSearchResult[];
  
  // Summary for AI prompt
  summary: string;
}

/**
 * Search queries to gather chain information
 */
const SEARCH_QUERIES = [
  (chain: string) => `${chain} blockchain technical documentation SDK`,
  (chain: string) => `${chain} mainnet launch date TVL market cap`,
  (chain: string) => `${chain} wallet integration support Ledger Trezor`,
  (chain: string) => `${chain} consensus mechanism EVM compatible`,
];

/**
 * Parse search results to extract chain data
 */
function parseSearchResults(
  chainName: string,
  results: WebSearchResult[]
): Partial<ChainWebData> {
  const data: Partial<ChainWebData> = {
    recentNews: [],
  };
  
  for (const result of results) {
    const text = `${result.title} ${result.snippet}`.toLowerCase();
    
    // Detect VM type
    if (text.includes('evm') || text.includes('ethereum compatible')) {
      data.vmType = 'EVM';
    } else if (text.includes('cosmos') || text.includes('tendermint')) {
      data.vmType = 'Cosmos SDK';
    } else if (text.includes('substrate') || text.includes('polkadot')) {
      data.vmType = 'Substrate';
    } else if (text.includes('move') || text.includes('aptos') || text.includes('sui')) {
      data.vmType = 'Move';
    } else if (text.includes('solana') || text.includes('rust program')) {
      data.vmType = 'Solana';
    }
    
    // Detect mainnet status
    if (text.includes('mainnet live') || text.includes('mainnet launch')) {
      data.mainnetStatus = 'live';
    } else if (text.includes('testnet') && !text.includes('mainnet')) {
      data.mainnetStatus = 'testnet';
    } else if (text.includes('upcoming') || text.includes('coming soon')) {
      data.mainnetStatus = 'upcoming';
    }
    
    // Detect consensus
    if (text.includes('proof of stake') || text.includes('pos')) {
      data.consensus = 'Proof of Stake';
    } else if (text.includes('proof of work') || text.includes('pow')) {
      data.consensus = 'Proof of Work';
    } else if (text.includes('delegated')) {
      data.consensus = 'Delegated PoS';
    }
    
    // Detect wallet support
    if (text.includes('metamask')) {
      data.existingWalletSupport = data.existingWalletSupport || [];
      if (!data.existingWalletSupport.includes('MetaMask')) {
        data.existingWalletSupport.push('MetaMask');
      }
    }
    if (text.includes('trezor')) {
      data.existingWalletSupport = data.existingWalletSupport || [];
      if (!data.existingWalletSupport.includes('Trezor')) {
        data.existingWalletSupport.push('Trezor');
      }
    }
    
    // Extract URLs
    if (result.url.includes('github.com')) {
      data.github = result.url;
    }
    if (result.url.includes('docs.') || result.url.includes('/docs')) {
      data.documentation = result.url;
    }
    
    // Collect news items
    if (result.title && !data.recentNews?.includes(result.title)) {
      data.recentNews?.push(result.title);
    }
  }
  
  return data;
}

/**
 * Generate summary for AI prompt
 */
function generateSummary(chainName: string, data: Partial<ChainWebData>): string {
  const parts: string[] = [`Web search results for "${chainName}":`];
  
  if (data.vmType) {
    parts.push(`- VM Type: ${data.vmType}`);
  }
  if (data.consensus) {
    parts.push(`- Consensus: ${data.consensus}`);
  }
  if (data.mainnetStatus) {
    parts.push(`- Mainnet Status: ${data.mainnetStatus}`);
  }
  if (data.existingWalletSupport?.length) {
    parts.push(`- Existing Wallet Support: ${data.existingWalletSupport.join(', ')}`);
  }
  if (data.github) {
    parts.push(`- GitHub: ${data.github}`);
  }
  if (data.documentation) {
    parts.push(`- Documentation: ${data.documentation}`);
  }
  if (data.recentNews?.length) {
    parts.push(`- Recent News: ${data.recentNews.slice(0, 3).join('; ')}`);
  }
  
  if (parts.length === 1) {
    parts.push('- Limited information found. Manual research recommended.');
  }
  
  return parts.join('\n');
}

/**
 * Serper API response (organic results)
 * Docs: https://serper.dev/docs
 */
interface SerperOrganicResult {
  title: string;
  snippet?: string;
  link: string;
}

/**
 * Real web search via Serper (Google Search API).
 * Enable by setting SERPER_API_KEY in env. Otherwise uses mock data.
 */
async function searchWithSerper(chainName: string): Promise<WebSearchResult[] | null> {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey || apiKey.trim() === '') return null;

  const queries = SEARCH_QUERIES.slice(0, 2).map((q) => q(chainName));
  const allResults: WebSearchResult[] = [];

  for (const q of queries) {
    try {
      const res = await fetch('https://google.serper.dev/search', {
        method: 'POST',
        headers: {
          'X-API-KEY': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ q, num: 5 }),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { organic?: SerperOrganicResult[] };
      const organic = data.organic ?? [];
      for (const o of organic) {
        allResults.push({
          title: o.title,
          snippet: o.snippet ?? '',
          url: o.link,
        });
      }
    } catch {
      // ignore per-query errors
    }
  }

  return allResults.length > 0 ? allResults : null;
}

/**
 * Search for chain information. Uses real web search when SERPER_API_KEY is set,
 * otherwise returns mock data. For Gemini with Google Search grounding, use AI provider separately.
 */
export async function searchChainInfo(chainName: string): Promise<ChainWebData> {
  const realResults = await searchWithSerper(chainName);

  const searchResults: WebSearchResult[] =
    (realResults?.length ?? 0) > 0
      ? realResults!
      : [
          {
            title: `${chainName} - Official Documentation`,
            snippet: `Learn about ${chainName} blockchain architecture, SDKs, and integration guides.`,
            url: `https://docs.${chainName.toLowerCase().replace(/\s+/g, '')}.io`,
          },
          {
            title: `${chainName} GitHub Repository`,
            snippet: `Open source code for ${chainName} node, SDKs, and tools.`,
            url: `https://github.com/${chainName.toLowerCase().replace(/\s+/g, '')}`,
          },
        ];

  const parsedData = parseSearchResults(chainName, searchResults);

  return {
    chainName,
    searchedAt: new Date().toISOString(),
    searchResults,
    summary: generateSummary(chainName, parsedData),
    ...parsedData,
  };
}

/**
 * Format web data for AI prompt context
 */
export function formatWebDataForPrompt(webData: ChainWebData): string {
  return `
## Web Search Intelligence (${webData.searchedAt})

${webData.summary}

### Raw Search Results
${webData.searchResults.map(r => `- [${r.title}](${r.url}): ${r.snippet}`).join('\n')}
`;
}

