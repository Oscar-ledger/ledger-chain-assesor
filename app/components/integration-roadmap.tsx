'use client';

import { useState, useMemo } from 'react';
import { INTEGRATION_PIPELINE, getPipelineStats, getCandidatesByStatus, PipelineCandidate } from '@/app/lib/integration-pipeline';
import { LEDGER_STATS, getChainsByCategory } from '@/app/lib/ledger-support';
import { LAUNCH_CALENDAR, getUpcomingLaunches } from '@/app/lib/launch-calendar';
import { DataSourceIndicator, MockBadge, RealBadge } from './data-status-banner';

type ViewMode = 'timeline' | 'kanban' | 'table';
type FilterStatus = 'all' | 'WIP' | 'TECH_ASSESSMENT' | 'PARKING_LOT' | 'COMPLETED';

export default function IntegrationRoadmap() {
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const stats = getPipelineStats();
  const upcomingLaunches = getUpcomingLaunches(60); // Next 60 days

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

  const tierColors = {
    STANDARD: 'bg-green-500/20 text-green-400 border-green-500/50',
    ADVANCED: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
    COMPLEX: 'bg-red-500/20 text-red-400 border-red-500/50',
  };

  const statusColors = {
    WIP: 'bg-blue-500',
    TECH_ASSESSMENT: 'bg-purple-500',
    PARKING_LOT: 'bg-gray-500',
    COMPLETED: 'bg-green-500',
  };

  const ChainCard = ({ chain }: { chain: PipelineCandidate }) => (
    <div className="bg-[#111] border border-gray-800 rounded-lg p-3 hover:border-gray-600 transition-colors">
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="font-medium text-white">{chain.chainName}</h4>
          {chain.jiraTicket && (
            <a 
              href={`https://ledgerhq.atlassian.net/browse/${chain.jiraTicket}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-400 hover:underline"
            >
              {chain.jiraTicket}
            </a>
          )}
        </div>
        <span className={`px-2 py-0.5 rounded text-xs font-medium border ${tierColors[chain.tier]}`}>
          {chain.tier}
        </span>
      </div>
      
      <div className="flex items-center gap-2 text-xs text-gray-400">
        {chain.tShirtSize && (
          <span className="px-1.5 py-0.5 bg-gray-800 rounded">{chain.tShirtSize}</span>
        )}
        {chain.deviceAppStatus && (
          <span className="truncate max-w-32" title={chain.deviceAppStatus}>
            {chain.deviceAppStatus}
          </span>
        )}
      </div>
      
      {chain.notes && (
        <p className="mt-2 text-xs text-gray-500 line-clamp-2">{chain.notes}</p>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 bg-[#111]">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Integration Roadmap</h1>
              <p className="text-sm text-gray-500">Full pipeline visibility • Updated from Confluence</p>
            </div>
            <div className="flex items-center gap-4">
              <RealBadge source="Confluence + JIRA" />
              <a href="/sales" className="text-sm text-blue-400 hover:underline">← Back to Sales</a>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="border-b border-gray-800 bg-[#0d0d0d]">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="grid grid-cols-6 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400">{LEDGER_STATS.total}</div>
              <div className="text-xs text-gray-500">Supported</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-400">{stats.byStatus.wip}</div>
              <div className="text-xs text-gray-500">WIP</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-400">{stats.byStatus.tech_assessment}</div>
              <div className="text-xs text-gray-500">Tech Assessment</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-400">{stats.byStatus.parking_lot}</div>
              <div className="text-xs text-gray-500">Parking Lot</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-emerald-400">{stats.byStatus.completed || 0}</div>
              <div className="text-xs text-gray-500">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-400">{upcomingLaunches.length}</div>
              <div className="text-xs text-gray-500">Launches (60d)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            {/* View Toggle */}
            <div className="flex gap-2">
              {(['kanban', 'table', 'timeline'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                    viewMode === mode
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  {mode === 'kanban' && '📋'} 
                  {mode === 'table' && '📊'} 
                  {mode === 'timeline' && '📅'} 
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </button>
              ))}
            </div>

            {/* Search */}
            <input
              type="text"
              placeholder="Search chains..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-1.5 bg-gray-800 border border-gray-700 rounded text-sm text-white placeholder-gray-500 w-48"
            />

            {/* Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as FilterStatus)}
              className="px-3 py-1.5 bg-gray-800 border border-gray-700 rounded text-sm text-white"
            >
              <option value="all">All Status</option>
              <option value="WIP">WIP Only</option>
              <option value="TECH_ASSESSMENT">Tech Assessment</option>
              <option value="PARKING_LOT">Parking Lot</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-6">
        {/* Kanban View */}
        {viewMode === 'kanban' && (
          <div className="grid grid-cols-4 gap-4">
            {/* WIP Column */}
            <div className="bg-[#0d0d0d] rounded-xl border border-gray-800">
              <div className="px-4 py-3 border-b border-gray-800 bg-blue-900/20">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                  <h3 className="font-semibold text-blue-300">Work In Progress</h3>
                  <span className="ml-auto bg-blue-900 px-2 py-0.5 rounded text-xs text-blue-300">
                    {groupedByStatus.WIP.length}
                  </span>
                </div>
              </div>
              <div className="p-3 space-y-2 max-h-[60vh] overflow-y-auto">
                {groupedByStatus.WIP.map((chain) => (
                  <ChainCard key={chain.chainName} chain={chain} />
                ))}
              </div>
            </div>

            {/* Tech Assessment Column */}
            <div className="bg-[#0d0d0d] rounded-xl border border-gray-800">
              <div className="px-4 py-3 border-b border-gray-800 bg-purple-900/20">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-purple-500 rounded-full"></span>
                  <h3 className="font-semibold text-purple-300">Tech Assessment</h3>
                  <span className="ml-auto bg-purple-900 px-2 py-0.5 rounded text-xs text-purple-300">
                    {groupedByStatus.TECH_ASSESSMENT.length}
                  </span>
                </div>
              </div>
              <div className="p-3 space-y-2 max-h-[60vh] overflow-y-auto">
                {groupedByStatus.TECH_ASSESSMENT.map((chain) => (
                  <ChainCard key={chain.chainName} chain={chain} />
                ))}
              </div>
            </div>

            {/* Parking Lot Column */}
            <div className="bg-[#0d0d0d] rounded-xl border border-gray-800">
              <div className="px-4 py-3 border-b border-gray-800 bg-gray-800/50">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-gray-500 rounded-full"></span>
                  <h3 className="font-semibold text-gray-300">Parking Lot</h3>
                  <span className="ml-auto bg-gray-700 px-2 py-0.5 rounded text-xs text-gray-300">
                    {groupedByStatus.PARKING_LOT.length}
                  </span>
                </div>
              </div>
              <div className="p-3 space-y-2 max-h-[60vh] overflow-y-auto">
                {groupedByStatus.PARKING_LOT.map((chain) => (
                  <ChainCard key={chain.chainName} chain={chain} />
                ))}
              </div>
            </div>

            {/* Completed Column */}
            <div className="bg-[#0d0d0d] rounded-xl border border-gray-800">
              <div className="px-4 py-3 border-b border-gray-800 bg-green-900/20">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                  <h3 className="font-semibold text-green-300">Completed</h3>
                  <span className="ml-auto bg-green-900 px-2 py-0.5 rounded text-xs text-green-300">
                    {groupedByStatus.COMPLETED.length}
                  </span>
                </div>
              </div>
              <div className="p-3 space-y-2 max-h-[60vh] overflow-y-auto">
                {groupedByStatus.COMPLETED.map((chain) => (
                  <ChainCard key={chain.chainName} chain={chain} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Table View */}
        {viewMode === 'table' && (
          <div className="bg-[#111] rounded-xl border border-gray-800 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-800/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Chain</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Tier</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Size</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Device App</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">JIRA</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {filteredPipeline.map((chain) => (
                  <tr key={chain.chainName} className="hover:bg-gray-800/30">
                    <td className="px-4 py-3 font-medium text-white">{chain.chainName}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium ${
                        chain.status === 'WIP' ? 'bg-blue-900/50 text-blue-300' :
                        chain.status === 'TECH_ASSESSMENT' ? 'bg-purple-900/50 text-purple-300' :
                        chain.status === 'COMPLETED' ? 'bg-green-900/50 text-green-300' :
                        'bg-gray-700 text-gray-300'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusColors[chain.status]}`}></span>
                        {chain.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs border ${tierColors[chain.tier]}`}>
                        {chain.tier}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-400">{chain.tShirtSize || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-400 max-w-48 truncate" title={chain.deviceAppStatus}>
                      {chain.deviceAppStatus || '—'}
                    </td>
                    <td className="px-4 py-3">
                      {chain.jiraTicket ? (
                        <a 
                          href={`https://ledgerhq.atlassian.net/browse/${chain.jiraTicket}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:underline text-sm"
                        >
                          {chain.jiraTicket}
                        </a>
                      ) : (
                        <span className="text-gray-600">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 max-w-64 truncate" title={chain.notes}>
                      {chain.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Timeline View */}
        {viewMode === 'timeline' && (
          <div className="space-y-8">
            {/* Upcoming Launches */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                🚀 Upcoming Launches
                <RealBadge source="Launch Calendar" />
              </h2>
              {upcomingLaunches.length === 0 ? (
                <p className="text-gray-500">No launches in the next 60 days</p>
              ) : (
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-800"></div>
                  <div className="space-y-4 pl-12">
                    {upcomingLaunches.map((launch, i) => (
                      <div key={i} className="relative">
                        <div className="absolute -left-8 w-4 h-4 bg-orange-500 rounded-full border-4 border-[#0a0a0a]"></div>
                        <div className="bg-[#111] border border-gray-800 rounded-lg p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium text-white">{launch.chain}</h4>
                              <p className="text-sm text-gray-400">{launch.scope}</p>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-orange-400 font-medium">{launch.suggestedCommsDate}</div>
                              <div className="text-xs text-gray-500">{launch.status}</div>
                            </div>
                          </div>
                          {launch.notes && (
                            <p className="mt-2 text-sm text-gray-500">{launch.notes}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Active Work */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                🔄 Active Development ({groupedByStatus.WIP.length} chains)
              </h2>
              <div className="grid grid-cols-3 gap-4">
                {groupedByStatus.WIP.slice(0, 9).map((chain) => (
                  <ChainCard key={chain.chainName} chain={chain} />
                ))}
              </div>
            </div>

            {/* Tech Assessments */}
            <div>
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                🔍 Under Technical Assessment ({groupedByStatus.TECH_ASSESSMENT.length} chains)
              </h2>
              <div className="grid grid-cols-3 gap-4">
                {groupedByStatus.TECH_ASSESSMENT.map((chain) => (
                  <ChainCard key={chain.chainName} chain={chain} />
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 bg-[#0d0d0d]">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center gap-4">
              <DataSourceIndicator source="Confluence 2026 Device Apps Roadmap" />
              <span>•</span>
              <span>Last sync: 2026-01-26</span>
            </div>
            <div className="flex items-center gap-4">
              <a href="/sales" className="text-blue-400 hover:underline">Sales Dashboard</a>
              <a href="/config" className="text-blue-400 hover:underline">Config Generator</a>
              <a href="/dashboard" className="text-blue-400 hover:underline">Overview</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

