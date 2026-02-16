'use client';

import { useState, useMemo, useEffect } from 'react';
import { INTEGRATION_PIPELINE, getPipelineStats, getCandidatesByStatus, PipelineCandidate, PIPELINE_LAST_UPDATED } from '@/app/lib/integration-pipeline';
import { LEDGER_STATS } from '@/app/lib/ledger-support';
import { getUpcomingLaunches } from '@/app/lib/launch-calendar';
import type { ChainProfile } from '@/app/lib/chain-profiles';

type ViewMode = 'kanban' | 'table';
type FilterStatus = 'all' | 'WIP' | 'TECH_ASSESSMENT' | 'PARKING_LOT' | 'COMPLETED';

export default function IntegrationRoadmap() {
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedChain, setSelectedChain] = useState<PipelineCandidate | null>(null);
  const [chainProfile, setChainProfile] = useState<Partial<ChainProfile> | null>(null);

  useEffect(() => {
    if (!selectedChain) {
      setChainProfile(null);
      return;
    }
    let cancelled = false;
    fetch(`/api/chain/profile?chainName=${encodeURIComponent(selectedChain.chainName)}`)
      .then((res) => (res.ok ? res.json() : { profile: null }))
      .then((data) => {
        if (!cancelled && data?.profile) setChainProfile(data.profile);
        else if (!cancelled) setChainProfile(null);
      })
      .catch(() => {
        if (!cancelled) setChainProfile(null);
      });
    return () => { cancelled = true; };
  }, [selectedChain?.chainName]);

  const stats = getPipelineStats();
  const upcomingLaunches = getUpcomingLaunches();

  // Filter pipeline
  const filteredPipeline = useMemo(() => {
    let items = [...INTEGRATION_PIPELINE];
    
    if (filterStatus !== 'all') {
      items = items.filter(c => c.status === filterStatus);
    }
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      items = items.filter(c => 
        c.chainName.toLowerCase().includes(term) ||
        c.notes?.toLowerCase().includes(term)
      );
    }
    
    return items;
  }, [filterStatus, searchTerm]);

  // Group by status for kanban
  const groupedByStatus = useMemo(() => ({
    WIP: getCandidatesByStatus('WIP'),
    TECH_ASSESSMENT: getCandidatesByStatus('TECH_ASSESSMENT'),
    PARKING_LOT: getCandidatesByStatus('PARKING_LOT'),
    COMPLETED: getCandidatesByStatus('COMPLETED'),
  }), []);

  const tierStyles = {
    STANDARD: 'bg-green-100 text-green-700 border-green-200',
    ADVANCED: 'bg-amber-100 text-amber-700 border-amber-200',
    COMPLEX: 'bg-red-100 text-red-700 border-red-200',
  };

  const ChainCard = ({ chain }: { chain: PipelineCandidate }) => (
    <button
      type="button"
      onClick={() => setSelectedChain(chain)}
      className="w-full text-left bg-white border border-gray-200 rounded-lg p-3 hover:border-gray-300 hover:shadow-sm transition-colors cursor-pointer"
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="font-medium text-gray-900 text-sm">{chain.chainName}</h4>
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
        </div>
        <span className={`px-1.5 py-0.5 rounded text-xs font-medium border ${tierStyles[chain.tier]}`}>
          {chain.tier}
        </span>
      </div>
      
      <div className="flex items-center gap-2 text-xs text-gray-500">
        {chain.tShirtSize && (
          <span className="px-1.5 py-0.5 bg-gray-100 rounded">{chain.tShirtSize}</span>
        )}
        {chain.deviceAppStatus && (
          <span className="truncate max-w-32" title={chain.deviceAppStatus}>
            {chain.deviceAppStatus}
          </span>
        )}
      </div>
      
      {chain.notes && (
        <p className="mt-2 text-xs text-gray-400 line-clamp-2">{chain.notes}</p>
      )}
      <p className="mt-1.5 text-xs text-gray-400">Click for details →</p>
    </button>
  );

  const ChainDetailModal = ({ chain, profile, onClose }: { chain: PipelineCandidate; profile: Partial<ChainProfile> | null; onClose: () => void }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">{chain.chainName}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <dl className="space-y-3 text-sm">
          {profile?.phase && (
            <div>
              <dt className="text-gray-500 font-medium">Phase</dt>
              <dd className="text-gray-900 capitalize">{profile.phase}</dd>
            </div>
          )}
          {profile?.chainFamily && (
            <div>
              <dt className="text-gray-500 font-medium">Chain family</dt>
              <dd className="text-gray-900">{profile.chainFamily}</dd>
            </div>
          )}
          {(profile?.marketCap != null || profile?.tvl != null) && (
            <div>
              <dt className="text-gray-500 font-medium">Market / TVL</dt>
              <dd className="text-gray-900">
                {profile.marketCap != null && `Market cap: ${profile.marketCap >= 1e9 ? `$${(profile.marketCap / 1e9).toFixed(2)}B` : profile.marketCap >= 1e6 ? `$${(profile.marketCap / 1e6).toFixed(2)}M` : `$${profile.marketCap}`}`}
                {profile.marketCap != null && profile.tvl != null && ' · '}
                {profile.tvl != null && `TVL: ${profile.tvl >= 1e9 ? `$${(profile.tvl / 1e9).toFixed(2)}B` : profile.tvl >= 1e6 ? `$${(profile.tvl / 1e6).toFixed(2)}M` : `$${profile.tvl}`}`}
              </dd>
            </div>
          )}
          {profile?.activeUsers && (
            <div>
              <dt className="text-gray-500 font-medium">Active users</dt>
              <dd className="text-gray-900">{profile.activeUsers}</dd>
            </div>
          )}
          {profile?.smartContractLanguage && (
            <div>
              <dt className="text-gray-500 font-medium">Smart contract language</dt>
              <dd className="text-gray-900">{profile.smartContractLanguage}</dd>
            </div>
          )}
          <div>
            <dt className="text-gray-500 font-medium">Status</dt>
            <dd>
              <span className={`px-2 py-0.5 rounded text-xs ${
                chain.status === 'WIP' ? 'bg-blue-100 text-blue-700' :
                chain.status === 'TECH_ASSESSMENT' ? 'bg-purple-100 text-purple-700' :
                chain.status === 'PARKING_LOT' ? 'bg-gray-100 text-gray-700' :
                'bg-green-100 text-green-700'
              }`}>
                {chain.status.replace('_', ' ')}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-gray-500 font-medium">Tier</dt>
            <dd>
              <span className={`px-2 py-0.5 rounded text-xs border ${tierStyles[chain.tier]}`}>
                {chain.tier}
              </span>
            </dd>
          </div>
          {chain.tShirtSize && (
            <div>
              <dt className="text-gray-500 font-medium">Effort (t-shirt)</dt>
              <dd className="text-gray-900">{chain.tShirtSize}</dd>
            </div>
          )}
          <div>
            <dt className="text-gray-500 font-medium">Device app / where we&apos;re at</dt>
            <dd className="text-gray-900">{chain.deviceAppStatus || '—'}</dd>
          </div>
          {profile?.history && (
            <div>
              <dt className="text-gray-500 font-medium">History</dt>
              <dd className="text-gray-900 text-xs">{profile.history}</dd>
            </div>
          )}
          {chain.notes && (
            <div>
              <dt className="text-gray-500 font-medium">Notes</dt>
              <dd className="text-gray-900 whitespace-pre-wrap">{chain.notes}</dd>
            </div>
          )}
          {profile?.documentation && profile.documentation.length > 0 && (
            <div>
              <dt className="text-gray-500 font-medium">Documentation</dt>
              <dd className="text-gray-900">
                <ul className="list-disc list-inside space-y-0.5">
                  {profile.documentation.map((url, i) => (
                    <li key={i}>
                      <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline truncate block max-w-full" title={url}>
                        {url.replace(/^https?:\/\//, '').slice(0, 40)}…
                      </a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
          {chain.jiraTicket && (
            <div>
              <dt className="text-gray-500 font-medium">Jira</dt>
              <dd>
                <a
                  href={`https://ledgerhq.atlassian.net/browse/${chain.jiraTicket}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {chain.jiraTicket} →
                </a>
              </dd>
            </div>
          )}
        </dl>
        <div className="mt-6 pt-4 border-t border-gray-100 flex gap-2">
          <a
            href={`/?assess=${encodeURIComponent(chain.chainName)}`}
            className="px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
          >
            Get quick estimate
          </a>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Integration Roadmap</h1>
              <p className="text-sm text-gray-500">Pipeline from Confluence (manual sync). Last updated in app: {PIPELINE_LAST_UPDATED}. For live tech-assessment issues, use the dashboard with Jira configured.</p>
              <p className="text-xs text-gray-400 mt-1">Recommend re-sync from Confluence at least weekly. Source: <a href="https://ledgerhq.atlassian.net/wiki/spaces/NA/pages/6597148708" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">2026 Device apps roadmap</a>.</p>
            </div>
            <a href="/" className="text-sm text-gray-500 hover:text-gray-900">Back</a>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="border-b border-gray-200 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="grid grid-cols-6 gap-4">
            {[
              { value: LEDGER_STATS.totalChains, label: 'Chains in DB', color: 'text-green-600' },
              { value: stats.byStatus.wip, label: 'WIP', color: 'text-blue-600' },
              { value: stats.byStatus.tech_assessment, label: 'Tech Assessment', color: 'text-purple-600' },
              { value: stats.byStatus.parking_lot, label: 'Parking Lot', color: 'text-gray-500' },
              { value: stats.byStatus.completed || 0, label: 'Completed', color: 'text-emerald-600' },
              { value: upcomingLaunches.length, label: 'Launches (30d)', color: 'text-amber-600' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                <div className="text-xs text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-4">
          <input
            type="text"
            placeholder="Search chains..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gray-300"
          />
          
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
            {(['all', 'WIP', 'TECH_ASSESSMENT', 'PARKING_LOT'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                  filterStatus === status
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {status === 'all' ? 'All' : status.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="ml-auto flex gap-1 bg-gray-100 p-1 rounded-lg">
            {(['kanban', 'table'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                  viewMode === mode
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {viewMode === 'kanban' ? (
          <div className="grid grid-cols-4 gap-4">
            {[
              { status: 'WIP', label: 'Work in Progress', items: groupedByStatus.WIP, color: 'border-blue-300 bg-blue-50' },
              { status: 'TECH_ASSESSMENT', label: 'Tech Assessment', items: groupedByStatus.TECH_ASSESSMENT, color: 'border-purple-300 bg-purple-50' },
              { status: 'PARKING_LOT', label: 'Parking Lot', items: groupedByStatus.PARKING_LOT, color: 'border-gray-300 bg-gray-50' },
              { status: 'COMPLETED', label: 'Completed', items: groupedByStatus.COMPLETED, color: 'border-green-300 bg-green-50' },
            ].map((column) => (
              <div key={column.status} className={`rounded-lg border-2 ${column.color} p-3`}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900 text-sm">{column.label}</h3>
                  <span className="text-xs text-gray-500">{column.items.length}</span>
                </div>
                <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                  {column.items.map((chain) => (
                    <ChainCard key={chain.chainName} chain={chain} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Chain</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Tier</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Size</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">JIRA</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Notes</th>
                </tr>
              </thead>
              <tbody>
                {filteredPipeline.map((chain) => (
                  <tr
                    key={chain.chainName}
                    onClick={() => setSelectedChain(chain)}
                    className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                  >
                    <td className="py-3 px-4 font-medium text-gray-900">{chain.chainName}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        chain.status === 'WIP' ? 'bg-blue-100 text-blue-700' :
                        chain.status === 'TECH_ASSESSMENT' ? 'bg-purple-100 text-purple-700' :
                        chain.status === 'PARKING_LOT' ? 'bg-gray-100 text-gray-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {chain.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs border ${tierStyles[chain.tier]}`}>
                        {chain.tier}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500">{chain.tShirtSize || '-'}</td>
                    <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                      {chain.jiraTicket ? (
                        <a 
                          href={`https://ledgerhq.atlassian.net/browse/${chain.jiraTicket}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {chain.jiraTicket}
                        </a>
                      ) : '-'}
                    </td>
                    <td className="py-3 px-4 text-gray-500 max-w-xs truncate">{chain.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedChain && (
        <ChainDetailModal chain={selectedChain} profile={chainProfile} onClose={() => setSelectedChain(null)} />
      )}
    </div>
  );
}
