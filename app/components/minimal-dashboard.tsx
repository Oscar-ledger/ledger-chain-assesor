'use client';

import { useState } from 'react';
import { LEDGER_STATS } from '@/app/lib/ledger-support';
import { getPipelineStats, getCandidatesByStatus, getQuickWins, PipelineCandidate } from '@/app/lib/integration-pipeline';

interface AssessmentResult {
  chainName: string;
  complexity: string;
  estimatedWeeks: number;
  source?: {
    confidence: string;
    confidencePercent: number;
    primary: string;
    warning?: string;
  };
  whyThisComplexity?: string[];
  jiraTicket?: string;
}

export default function MinimalDashboard() {
  const [searchTerm, setSearchTerm] = useState('');
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'new' | 'wip' | 'quickwins'>('new');

  const stats = getPipelineStats();
  const newChains = getCandidatesByStatus('TECH_ASSESSMENT'); // NEW - need assessment
  const wipChains = getCandidatesByStatus('WIP');
  const quickWins = getQuickWins();

  const handleAssess = async (name?: string) => {
    const chainName = name || searchTerm;
    if (!chainName.trim()) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/sales-assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chainName }),
      });
      const data = await response.json();
      setResult({
        chainName,
        complexity: data.complexity,
        estimatedWeeks: data.estimatedWeeks,
        source: data.source,
        whyThisComplexity: data.whyThisComplexity,
        jiraTicket: data.jiraTicket,
      });
      setSearchTerm('');
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const TabButton = ({ id, label, count }: { id: 'new' | 'wip' | 'quickwins'; label: string; count: number }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
        activeTab === id 
          ? 'bg-gray-900 text-white' 
          : 'text-gray-500 hover:text-gray-900'
      }`}
    >
      {label} <span className="ml-1 text-xs opacity-60">{count}</span>
    </button>
  );

  const ChainRow = ({ chain, isNew = false }: { chain: PipelineCandidate; isNew?: boolean }) => (
    <div 
      onClick={() => handleAssess(chain.chainName)}
      className="flex items-center justify-between py-3 px-4 -mx-4 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-600">
          {chain.chainName.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <div className="font-medium text-gray-900">{chain.chainName}</div>
          <div className="text-xs text-gray-400">
            {chain.tier} {chain.tShirtSize && `· ${chain.tShirtSize}`}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {chain.jiraTicket && (
          <a
            href={`https://ledgerhq.atlassian.net/browse/${chain.jiraTicket}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-xs text-blue-600 hover:underline"
          >
            {chain.jiraTicket}
          </a>
        )}
        {isNew && (
          <span className="px-2 py-0.5 text-xs font-medium bg-amber-100 text-amber-700 rounded">
            needs assessment
          </span>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Subtle gradient decoration */}
      <div 
        className="fixed top-0 right-0 w-96 h-96 rounded-full opacity-20 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #FF6B35 0%, transparent 70%)', filter: 'blur(60px)' }}
      />
      
      {/* Header */}
      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <h1 className="text-lg font-semibold">Integration Hub</h1>
            <nav className="flex items-center gap-6 text-sm">
              <a href="/roadmap" className="text-gray-500 hover:text-gray-900">roadmap</a>
              <a href="/how" className="text-gray-500 hover:text-gray-900">docs</a>
              <a href="/config" className="text-gray-500 hover:text-gray-900">config</a>
            </nav>
          </div>
          <span className="text-sm text-gray-400">{LEDGER_STATS.total} supported</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Hero */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-semibold tracking-tight mb-3">
            Chain Assessment
          </h2>
          <p className="text-gray-500">
            Get instant complexity estimates and integration timelines
          </p>
        </div>

        {/* Search */}
        <div className="max-w-lg mx-auto mb-12">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter blockchain name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAssess()}
              className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gray-400"
            />
            <button
              onClick={() => handleAssess()}
              disabled={loading || !searchTerm.trim()}
              className="px-6 py-3 bg-gray-900 text-white rounded-lg font-medium disabled:opacity-50 hover:bg-gray-800 transition-colors"
            >
              {loading ? '...' : 'Assess'}
            </button>
          </div>
        </div>

        {/* Result */}
        {result && (
          <div className="max-w-lg mx-auto mb-12 animate-fadeIn">
            <div className="border border-gray-200 rounded-xl p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-xl font-semibold">{result.chainName}</h3>
                  <p className="text-sm text-gray-500 mt-1">{result.source?.primary}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  result.complexity === 'LOW' ? 'bg-green-100 text-green-700' :
                  result.complexity === 'MEDIUM' ? 'bg-amber-100 text-amber-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {result.complexity}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-semibold">{result.estimatedWeeks}</div>
                  <div className="text-sm text-gray-500">weeks</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-semibold">{result.source?.confidencePercent || 50}%</div>
                  <div className="text-sm text-gray-500">confidence</div>
                </div>
              </div>

              {result.source?.warning && (
                <p className="text-sm text-amber-700 bg-amber-50 p-3 rounded-lg mb-4">
                  {result.source.warning}
                </p>
              )}

              <div className="flex gap-2 pt-2 border-t border-gray-100">
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(`${result.chainName}: ${result.complexity} complexity, ~${result.estimatedWeeks} weeks`);
                  }}
                  className="px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Copy
                </button>
                <button 
                  onClick={() => window.open('https://ledgerhq.atlassian.net/secure/CreateIssue.jspa', '_blank')}
                  className="px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Create JIRA
                </button>
                <button 
                  onClick={() => setResult(null)}
                  className="px-3 py-2 text-sm text-gray-400 hover:text-gray-600 rounded-lg transition-colors ml-auto"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="p-4 border border-gray-100 rounded-xl">
            <div className="text-2xl font-semibold">{LEDGER_STATS.total}</div>
            <div className="text-sm text-gray-500">Supported</div>
          </div>
          <div className="p-4 border border-gray-100 rounded-xl">
            <div className="text-2xl font-semibold text-amber-600">{newChains.length}</div>
            <div className="text-sm text-gray-500">Need Assessment</div>
          </div>
          <div className="p-4 border border-gray-100 rounded-xl">
            <div className="text-2xl font-semibold">{stats.byStatus.wip}</div>
            <div className="text-sm text-gray-500">In Progress</div>
          </div>
          <div className="p-4 border border-gray-100 rounded-xl">
            <div className="text-2xl font-semibold">{stats.byStatus.parking_lot}</div>
            <div className="text-sm text-gray-500">Pipeline</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          <TabButton id="new" label="New" count={newChains.length} />
          <TabButton id="wip" label="In Progress" count={wipChains.length} />
          <TabButton id="quickwins" label="Quick Wins" count={quickWins.length} />
        </div>

        {/* Chain lists */}
        <div className="border border-gray-200 rounded-xl p-4">
          {activeTab === 'new' && (
            <div>
              <p className="text-sm text-gray-500 mb-4">
                Chains awaiting technical assessment - click to get quick estimate
              </p>
              {newChains.length === 0 ? (
                <p className="text-gray-400 py-4">No chains awaiting assessment</p>
              ) : (
                newChains.map((chain) => (
                  <ChainRow key={chain.chainName} chain={chain} isNew />
                ))
              )}
            </div>
          )}

          {activeTab === 'wip' && (
            <div>
              <p className="text-sm text-gray-500 mb-4">
                Chains currently being integrated
              </p>
              {wipChains.map((chain) => (
                <ChainRow key={chain.chainName} chain={chain} />
              ))}
            </div>
          )}

          {activeTab === 'quickwins' && (
            <div>
              <p className="text-sm text-gray-500 mb-4">
                Easy integrations - XS effort, fast turnaround
              </p>
              {quickWins.map((chain) => (
                <ChainRow key={chain.chainName} chain={chain} />
              ))}
            </div>
          )}
        </div>

        {/* Quick access */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-400 mb-3">Popular chains</p>
          <div className="flex flex-wrap justify-center gap-2">
            {['Monad', 'Berachain', 'ALEO', 'Pharos', 'Ronin', 'Midnight'].map((chain) => (
              <button
                key={chain}
                onClick={() => handleAssess(chain)}
                className="px-3 py-1.5 text-sm text-gray-600 border border-gray-200 rounded-full hover:border-gray-400 transition-colors"
              >
                {chain}
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 mt-16">
        <div className="max-w-4xl mx-auto px-6 py-6 flex items-center justify-between text-sm text-gray-400">
          <span>Integration Hub</span>
          <span>Ledger 2026</span>
        </div>
      </footer>
    </div>
  );
}
