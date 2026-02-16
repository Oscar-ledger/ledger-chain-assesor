'use client';

import { useState } from 'react';

interface DataSource {
  name: string;
  status: 'real' | 'mock' | 'stale';
  description: string;
  lastUpdated?: string;
  file?: string;
}

export const DATA_SOURCES: DataSource[] = [
  {
    name: 'Ledger Support DB',
    status: 'real',
    description: 'Chains in app DB (ledger-support.ts)',
    lastUpdated: '2026-01-26',
    file: 'app/lib/ledger-support.ts',
  },
  {
    name: 'Integration Pipeline',
    status: 'real',
    description: '47 chains synced from Confluence roadmap',
    lastUpdated: '2026-01-26',
    file: 'app/lib/integration-pipeline.ts',
  },
  {
    name: 'Launch Calendar',
    status: 'real',
    description: 'Marketing launch dates from internal calendar',
    lastUpdated: '2026-01-26',
    file: 'app/lib/launch-calendar.ts',
  },
  {
    name: 'Integration History',
    status: 'real',
    description: '21 historical integration records',
    lastUpdated: '2026-01-26',
    file: 'app/lib/integration-database.ts',
  },
  {
    name: 'Rule-Based Patterns',
    status: 'real',
    description: '70+ complexity rules for chain families',
    lastUpdated: '2026-01-26',
    file: 'app/lib/rule-based-assessment.ts',
  },
  {
    name: 'Web Search',
    status: 'mock',
    description: 'Returns fake URLs and snippets - needs Tavily/SerpAPI',
    file: 'app/lib/web-search.ts:170-195',
  },
  {
    name: 'Price Data',
    status: 'mock',
    description: 'Hardcoded prices from 2025 - needs CoinGecko API',
    file: 'app/lib/blockchain-data.ts:265-276',
  },
  {
    name: 'AI Assessment',
    status: 'real',
    description: 'OpenAI GPT-5 / Gemini 1.5 Pro (requires API keys)',
    file: 'app/lib/ai-provider.ts',
  },
];

export function DataStatusBanner() {
  const [expanded, setExpanded] = useState(false);
  
  const mockSources = DATA_SOURCES.filter(s => s.status === 'mock');
  const realSources = DATA_SOURCES.filter(s => s.status === 'real');

  return (
    <div className="bg-[#1a0a0a] border border-red-900/50 rounded-lg overflow-hidden">
      {/* Collapsed Banner */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-red-900/10 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-red-500 text-lg">⚠️</span>
          <span className="text-red-400 font-medium">
            {mockSources.length} MOCK data source{mockSources.length !== 1 ? 's' : ''} detected
          </span>
          <span className="text-gray-500">•</span>
          <span className="text-green-400 text-sm">
            {realSources.length} real sources active
          </span>
        </div>
        <span className="text-gray-500">{expanded ? '▲' : '▼'}</span>
      </button>

      {/* Expanded Details */}
      {expanded && (
        <div className="border-t border-red-900/30 p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Mock Sources */}
            <div>
              <h4 className="text-red-400 font-semibold mb-3 flex items-center gap-2">
                <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                MOCK DATA (Needs Fix)
              </h4>
              <div className="space-y-2">
                {mockSources.map((source) => (
                  <div key={source.name} className="bg-red-900/20 border border-red-800/50 rounded-lg p-3">
                    <div className="font-medium text-red-300">{source.name}</div>
                    <div className="text-sm text-red-400/70">{source.description}</div>
                    {source.file && (
                      <div className="text-xs text-red-500/50 mt-1 font-mono">{source.file}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Real Sources */}
            <div>
              <h4 className="text-green-400 font-semibold mb-3 flex items-center gap-2">
                <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                REAL DATA (Production Ready)
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {realSources.map((source) => (
                  <div key={source.name} className="bg-green-900/10 border border-green-800/30 rounded-lg p-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-green-300 text-sm">{source.name}</span>
                      {source.lastUpdated && (
                        <span className="text-xs text-green-500/50">{source.lastUpdated}</span>
                      )}
                    </div>
                    <div className="text-xs text-green-400/60">{source.description}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Small inline badge for mock data indicators
 */
export function MockBadge({ tooltip }: { tooltip?: string }) {
  return (
    <span 
      className="inline-flex items-center px-1.5 py-0.5 bg-red-900/50 border border-red-700 rounded text-[10px] font-bold text-red-400 uppercase tracking-wider cursor-help"
      title={tooltip || 'This data is mocked and needs real API integration'}
    >
      MOCK
    </span>
  );
}

/**
 * Real data badge
 */
export function RealBadge({ source }: { source?: string }) {
  return (
    <span 
      className="inline-flex items-center px-1.5 py-0.5 bg-green-900/30 border border-green-800/50 rounded text-[10px] font-medium text-green-500 uppercase tracking-wider cursor-help"
      title={source ? `Source: ${source}` : 'Real data from verified source'}
    >
      REAL
    </span>
  );
}

/**
 * Data source indicator for sections
 */
export function DataSourceIndicator({ 
  source, 
  isMock = false,
  mockReason 
}: { 
  source: string; 
  isMock?: boolean;
  mockReason?: string;
}) {
  if (isMock) {
    return (
      <div className="flex items-center gap-2 text-xs">
        <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
        <span className="text-red-400 font-medium">MOCK</span>
        <span className="text-red-400/60">• {mockReason || source}</span>
      </div>
    );
  }
  
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
      <span className="text-green-500">Source: {source}</span>
    </div>
  );
}

