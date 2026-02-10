'use client';

import { useState, useEffect } from 'react';
import { LEDGER_STATS, getChainsByCategory } from '@/app/lib/ledger-support';
import { getPipelineStats, getCandidatesByStatus, getQuickWins } from '@/app/lib/integration-pipeline';
import { getUpcomingLaunches } from '@/app/lib/launch-calendar';
import { AssessmentResultCard } from './assessment-result-card';
import { DataStatusBanner, RealBadge, MockBadge } from './data-status-banner';

interface AssessmentResult {
  chainName: string;
  complexity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  estimatedWeeks: number;
  chainType?: string;
  isSupported?: boolean;
  isPipeline?: boolean;
  pipelineStatus?: string;
  whyThisComplexity?: string[];
  tShirtSize?: string;
  jiraTicket?: string;
  source?: {
    primary: string;
    confidence: 'HIGH' | 'MEDIUM' | 'LOW';
    confidencePercent: number;
    verifiedBy: string[];
    warning?: string;
  };
  firmwareRelevance?: 'none' | 'low' | 'medium' | 'high';
  requiresFirmwareSignOff?: boolean;
}

// Upcoming chains that are hot opportunities
const UPCOMING_CHAINS = [
  { name: 'Monad', ticker: 'MON', status: 'WIP', change: '+24.2%', category: 'EVM L1' },
  { name: 'Berachain', ticker: 'BERA', status: 'Live', change: '+18.5%', category: 'EVM' },
  { name: 'Somnia', ticker: 'SOMN', status: 'WIP', change: '+15.3%', category: 'EVM L1' },
  { name: 'ALEO', ticker: 'ALEO', status: 'WIP', change: '+12.1%', category: 'ZK Privacy' },
  { name: 'Pharos', ticker: 'PHAR', status: 'New', change: '+9.8%', category: 'L2' },
];

export default function LedgerDashboard() {
  const [searchTerm, setSearchTerm] = useState('');
  const [assessmentResult, setAssessmentResult] = useState<AssessmentResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'wip' | 'quickwins'>('upcoming');

  const stats = getPipelineStats();
  const wipChains = getCandidatesByStatus('WIP');
  const quickWins = getQuickWins();
  const upcomingLaunches = getUpcomingLaunches();

  const handleAssess = async (chainName?: string) => {
    const name = chainName || searchTerm;
    if (!name.trim()) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/sales-assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chainName: name }),
      });
      const data = await response.json();
      
      const statusText = data.whyThisComplexity?.[0] || '';
      const isSupported = statusText.includes('already integrated') || statusText.includes('Already Supported');
      const isPipeline = statusText.includes('Pipeline') || statusText.includes('WIP');
      
      setAssessmentResult({
        chainName: name,
        complexity: data.complexity,
        estimatedWeeks: data.estimatedWeeks || 0,
        chainType: data.chainType,
        isSupported,
        isPipeline,
        pipelineStatus: isPipeline ? statusText.split(':')[1]?.trim() : undefined,
        whyThisComplexity: data.whyThisComplexity || [],
        tShirtSize: data.tShirtSize,
        jiraTicket: data.jiraTicket,
        source: data.source,
        firmwareRelevance: data.firmwareRelevance,
        requiresFirmwareSignOff: data.requiresFirmwareSignOff,
      });
      setSearchTerm('');
    } catch (error) {
      console.error('Assessment failed:', error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Header with gradient */}
      <header className="relative overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
        <div className="absolute inset-0 opacity-30" style={{ background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.3) 0%, transparent 50%)' }}></div>
        <div className="relative max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                <span className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'var(--gradient-purple)' }}>
                  <span className="text-white font-bold">L</span>
                </span>
                Integration Hub
              </h1>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Blockchain Assessment & Pipeline</p>
            </div>
            <div className="flex items-center gap-8">
              <div className="text-center">
                <div className="text-2xl font-bold" style={{ color: 'var(--ledger-green-bright)' }}>{LEDGER_STATS.totalChains}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Supported</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold" style={{ color: 'var(--ledger-purple-light)' }}>{stats.byStatus.wip}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>In Progress</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{stats.byStatus.parking_lot}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Pipeline</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6">
        {/* Data Status */}
        <div className="mb-6">
          <DataStatusBanner />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Assessment & Results */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Assessment Card */}
            <div className="rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(180deg, rgba(139, 92, 246, 0.15) 0%, var(--bg-card) 100%)', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <span>⚡</span> Quick Assessment
                  </h2>
                  <RealBadge source="Deterministic" />
                </div>
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="Enter blockchain name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAssess()}
                    className="flex-1 px-4 py-3 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-default)' }}
                  />
                  <button
                    onClick={() => handleAssess()}
                    disabled={loading || !searchTerm.trim()}
                    className="px-8 py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-50"
                    style={{ background: 'var(--gradient-purple)' }}
                  >
                    {loading ? '...' : 'Assess'}
                  </button>
                </div>
              </div>
            </div>

            {/* Assessment Result */}
            {assessmentResult && (
              <AssessmentResultCard 
                result={assessmentResult}
                onClose={() => setAssessmentResult(null)}
              />
            )}

            {/* Tabs for different views */}
            <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
              {/* Tab Headers */}
              <div className="flex border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                {[
                  { id: 'upcoming', label: '🔥 Hot Chains', count: UPCOMING_CHAINS.length },
                  { id: 'wip', label: '🔄 In Progress', count: wipChains.length },
                  { id: 'quickwins', label: '🚀 Quick Wins', count: quickWins.length },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'text-white border-b-2'
                        : 'text-gray-500 hover:text-gray-300'
                    }`}
                    style={activeTab === tab.id ? { borderColor: 'var(--ledger-purple)' } : {}}
                  >
                    {tab.label}
                    <span className="ml-2 px-2 py-0.5 rounded-full text-xs" style={{ background: activeTab === tab.id ? 'var(--ledger-purple)' : 'var(--bg-elevated)' }}>
                      {tab.count}
                    </span>
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="p-4">
                {activeTab === 'upcoming' && (
                  <div className="space-y-2">
                    {UPCOMING_CHAINS.map((chain, i) => (
                      <div
                        key={chain.name}
                        onClick={() => handleAssess(chain.name)}
                        className="flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-all hover:translate-x-1"
                        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}
                      >
                        <span className="w-6 text-center font-medium" style={{ color: 'var(--text-muted)' }}>{i + 1}</span>
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: 'var(--gradient-purple)' }}>
                          {chain.ticker.slice(0, 2)}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-white">{chain.name}</div>
                          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{chain.category}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium" style={{ color: 'var(--ledger-green-bright)' }}>
                            ↗ {chain.change}
                          </div>
                          <div className={`text-xs px-2 py-0.5 rounded ${
                            chain.status === 'WIP' ? 'bg-blue-500/20 text-blue-400' :
                            chain.status === 'Live' ? 'bg-green-500/20 text-green-400' :
                            'bg-purple-500/20 text-purple-400'
                          }`}>
                            {chain.status}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div className="pt-2 flex items-center justify-center">
                      <MockBadge tooltip="Change % is placeholder - needs CoinGecko API" />
                    </div>
                  </div>
                )}

                {activeTab === 'wip' && (
                  <div className="space-y-2">
                    {wipChains.slice(0, 8).map((chain) => (
                      <div
                        key={chain.chainName}
                        onClick={() => handleAssess(chain.chainName)}
                        className="flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-all hover:translate-x-1"
                        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}
                      >
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: chain.tier === 'COMPLEX' ? 'var(--error-bg)' : chain.tier === 'ADVANCED' ? 'var(--warning-bg)' : 'var(--success-bg)' }}>
                          {chain.chainName.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-white">{chain.chainName}</div>
                          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{chain.deviceAppStatus || chain.tier}</div>
                        </div>
                        {chain.tShirtSize && (
                          <span className="px-2 py-1 rounded text-xs font-medium" style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}>
                            {chain.tShirtSize}
                          </span>
                        )}
                        {chain.jiraTicket && (
                          <a
                            href={`https://ledgerhq.atlassian.net/browse/${chain.jiraTicket}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-xs px-2 py-1 rounded hover:opacity-80"
                            style={{ background: 'var(--ledger-purple)', color: 'white' }}
                          >
                            {chain.jiraTicket}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'quickwins' && (
                  <div className="space-y-2">
                    {quickWins.map((chain) => (
                      <div
                        key={chain.chainName}
                        onClick={() => handleAssess(chain.chainName)}
                        className="flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-all hover:translate-x-1"
                        style={{ background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.1) 0%, var(--bg-secondary) 100%)', border: '1px solid rgba(16, 185, 129, 0.2)' }}
                      >
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: 'var(--gradient-green)' }}>
                          {chain.chainName.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-white">{chain.chainName}</div>
                          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{chain.notes || 'EVM - CAL only'}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium" style={{ color: 'var(--ledger-green-bright)' }}>
                            ~1 week
                          </div>
                          <div className="text-xs px-2 py-0.5 rounded bg-green-500/20 text-green-400">
                            XS effort
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - 1M Trend Style */}
          <div className="space-y-6">
            {/* Upcoming Launches */}
            <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
              <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <h3 className="font-semibold text-white">Upcoming Launches</h3>
                <div className="flex gap-1">
                  <button className="p-1.5 rounded" style={{ background: 'var(--bg-elevated)' }}>↗</button>
                  <button className="p-1.5 rounded" style={{ background: 'var(--bg-elevated)' }}>↘</button>
                </div>
              </div>
              <div className="p-4 space-y-3">
                {upcomingLaunches.length === 0 ? (
                  <p className="text-center py-4" style={{ color: 'var(--text-muted)' }}>No launches scheduled</p>
                ) : (
                  upcomingLaunches.slice(0, 5).map((launch, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="w-5 text-center" style={{ color: 'var(--text-muted)' }}>{i + 1}</span>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'var(--gradient-purple)' }}>
                        {launch.chain.slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-white text-sm">{launch.chain}</div>
                        <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{launch.scope}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm" style={{ color: 'var(--ledger-green-bright)' }}>{launch.suggestedCommsDate}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quick Links */}
            <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
              <div className="p-4 space-y-2">
                <a href="/roadmap" className="flex items-center gap-3 p-3 rounded-xl transition-colors" style={{ background: 'var(--bg-secondary)' }}>
                  <span className="text-xl">📋</span>
                  <div>
                    <div className="font-medium text-white">Roadmap</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Full pipeline view</div>
                  </div>
                </a>
                <a href="/config" className="flex items-center gap-3 p-3 rounded-xl transition-colors" style={{ background: 'var(--bg-secondary)' }}>
                  <span className="text-xl">⚙️</span>
                  <div>
                    <div className="font-medium text-white">CAL Config</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Generate PR configs</div>
                  </div>
                </a>
                <a href="/how" className="flex items-center gap-3 p-3 rounded-xl transition-colors" style={{ background: 'var(--bg-secondary)' }}>
                  <span className="text-xl">📖</span>
                  <div>
                    <div className="font-medium text-white">Documentation</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>How it works</div>
                  </div>
                </a>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-xl" style={{ background: 'linear-gradient(180deg, rgba(16, 185, 129, 0.1) 0%, var(--bg-card) 100%)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <div className="text-2xl font-bold" style={{ color: 'var(--ledger-green-bright)' }}>{LEDGER_STATS.ledgerWalletSupported}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>In Ledger Live</div>
              </div>
              <div className="p-4 rounded-xl" style={{ background: 'linear-gradient(180deg, rgba(139, 92, 246, 0.1) 0%, var(--bg-card) 100%)', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
                <div className="text-2xl font-bold" style={{ color: 'var(--ledger-purple-light)' }}>{LEDGER_STATS.enterpriseSupported}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Enterprise</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

