'use client';

import { useState } from 'react';
import { LAUNCH_CALENDAR, getUpcomingLaunches, getCalendarStats } from '@/app/lib/launch-calendar';
import { INTEGRATION_PIPELINE, getPipelineStats, getQuickWins, getCandidatesByStatus } from '@/app/lib/integration-pipeline';
import { LEDGER_STATS } from '@/app/lib/ledger-support';
import { DataStatusBanner, MockBadge, RealBadge, DataSourceIndicator } from './data-status-banner';
import { AssessmentResultCard, AssessmentActionBar } from './assessment-result-card';

interface SourceInfo {
  primary: string;
  secondary?: string;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  confidencePercent: number;
  verifiedBy: string[];
  lastUpdated?: string;
  warning?: string;
}

interface AssessmentResult {
  chainName: string;
  complexity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  estimatedWeeks: number;
  status: string;
  tier?: string;
  jiraTicket?: string;
  isSupported?: boolean;
  isPipeline?: boolean;
  pipelineStatus?: string;
  whyThisComplexity?: string[];
  tShirtSize?: string;
  source?: SourceInfo;
  firmwareRelevance?: 'none' | 'low' | 'medium' | 'high';
  requiresFirmwareSignOff?: boolean;
}

export default function SalesOpportunities() {
  const [searchTerm, setSearchTerm] = useState('');
  const [assessmentResult, setAssessmentResult] = useState<AssessmentResult | null>(null);
  const [loading, setLoading] = useState(false);

  const pipelineStats = getPipelineStats();
  const calendarStats = getCalendarStats();
  const upcomingLaunches = getUpcomingLaunches();
  const wipChains = getCandidatesByStatus('WIP');
  const techAssessments = getCandidatesByStatus('TECH_ASSESSMENT');
  const quickWins = getQuickWins();

  const handleAssess = async () => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    try {
      const response = await fetch('/api/sales-assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chainName: searchTerm }),
      });
      const data = await response.json();
      
      // Determine status flags from response
      const statusText = data.whyThisComplexity?.[0] || '';
      const isSupported = statusText.includes('already integrated') || statusText.includes('Already Supported');
      const isPipeline = statusText.includes('Pipeline') || statusText.includes('WIP') || statusText.includes('PARKING');
      
      setAssessmentResult({
        chainName: searchTerm,
        complexity: data.complexity as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
        estimatedWeeks: data.estimatedWeeks || 0,
        status: statusText,
        tier: data.chainType,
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
    } catch (error) {
      console.error('Assessment failed:', error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 bg-[#111]">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Blockchain Integration Hub</h1>
              <p className="text-sm text-gray-500">Sales & Opportunities Dashboard</p>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400">{LEDGER_STATS.totalChains}</div>
                <div className="text-gray-500">Supported</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400">{pipelineStats.byStatus.wip}</div>
                <div className="text-gray-500">In Progress</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-400">{pipelineStats.byStatus.tech_assessment}</div>
                <div className="text-gray-500">Assessing</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6">
        {/* Data Status Banner */}
        <div className="mb-6">
          <DataStatusBanner />
        </div>

        {/* Quick Assessment */}
        <div className="mb-8 bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl p-6 border border-blue-800/50">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">⚡ Quick Assessment</h2>
            <RealBadge source="Rule-based + AI" />
          </div>
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Enter blockchain name (e.g., Monad, Midnight, Ronin...)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAssess()}
              className="flex-1 bg-black/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={handleAssess}
              disabled={loading || !searchTerm.trim()}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 rounded-lg font-medium transition-colors"
            >
              {loading ? '...' : 'Assess'}
            </button>
          </div>
          
          {assessmentResult && (
            <div className="mt-6">
              <AssessmentResultCard 
                result={{
                  chainName: assessmentResult.chainName,
                  complexity: assessmentResult.complexity,
                  estimatedWeeks: assessmentResult.estimatedWeeks,
                  chainType: assessmentResult.tier,
                  isSupported: assessmentResult.isSupported,
                  isPipeline: assessmentResult.isPipeline,
                  pipelineStatus: assessmentResult.pipelineStatus,
                  whyThisComplexity: assessmentResult.whyThisComplexity,
                  tShirtSize: assessmentResult.tShirtSize,
                  jiraTicket: assessmentResult.jiraTicket,
                  source: assessmentResult.source,
                  firmwareRelevance: assessmentResult.firmwareRelevance,
                  requiresFirmwareSignOff: assessmentResult.requiresFirmwareSignOff,
                }}
                onClose={() => setAssessmentResult(null)}
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: Hot Opportunities */}
          <div className="space-y-6">
            {/* Upcoming Launches */}
            <div className="bg-[#111] rounded-xl border border-gray-800 overflow-hidden">
              <div className="px-4 py-3 bg-gradient-to-r from-orange-900/50 to-red-900/50 border-b border-gray-800">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-orange-300">🔥 Upcoming Launches</h3>
                  <RealBadge source="Launch Calendar" />
                </div>
                <p className="text-xs text-gray-400">Next 30 days</p>
              </div>
              <div className="p-4 space-y-3 max-h-80 overflow-y-auto">
                {upcomingLaunches.length === 0 ? (
                  <p className="text-gray-500 text-sm">No launches in next 30 days</p>
                ) : (
                  upcomingLaunches.map((launch, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-black/30 rounded-lg">
                      <div>
                        <div className="font-medium text-white">{launch.chain}</div>
                        <div className="text-xs text-gray-500">{launch.scope} • {launch.status}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-orange-400">{launch.suggestedCommsDate}</div>
                        {launch.notes && <div className="text-xs text-gray-500 max-w-32 truncate">{launch.notes}</div>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Active WIP */}
            <div className="bg-[#111] rounded-xl border border-gray-800 overflow-hidden">
              <div className="px-4 py-3 bg-gradient-to-r from-blue-900/50 to-cyan-900/50 border-b border-gray-800">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-blue-300">🔄 Work In Progress</h3>
                  <RealBadge source="Confluence" />
                </div>
                <p className="text-xs text-gray-400">{wipChains.length} active integrations</p>
              </div>
              <div className="p-4 space-y-2 max-h-64 overflow-y-auto">
                {wipChains.map((chain) => (
                  <div key={chain.chainName} className="flex items-center justify-between p-2 hover:bg-white/5 rounded">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${
                        chain.tier === 'STANDARD' ? 'bg-green-500' :
                        chain.tier === 'ADVANCED' ? 'bg-yellow-500' : 'bg-red-500'
                      }`}></span>
                      <span className="text-white">{chain.chainName}</span>
                    </div>
                    <span className="text-xs text-gray-500">{chain.tier}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: Active Conversations */}
          <div className="space-y-6">
            <div className="bg-[#111] rounded-xl border border-gray-800 overflow-hidden">
              <div className="px-4 py-3 bg-gradient-to-r from-purple-900/50 to-pink-900/50 border-b border-gray-800">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-purple-300">💬 Tech Assessments</h3>
                  <RealBadge source="JIRA" />
                </div>
                <p className="text-xs text-gray-400">{techAssessments.length} under review</p>
              </div>
              <div className="p-4 space-y-3">
                {techAssessments.map((chain) => (
                  <div key={chain.chainName} className="p-3 bg-black/30 rounded-lg border border-gray-800">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-white">{chain.chainName}</span>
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
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">{chain.deviceAppStatus}</span>
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        chain.tier === 'STANDARD' ? 'bg-green-900/50 text-green-400' :
                        chain.tier === 'ADVANCED' ? 'bg-yellow-900/50 text-yellow-400' :
                        'bg-red-900/50 text-red-400'
                      }`}>
                        {chain.tier || 'TBD'}
                      </span>
                    </div>
                    {chain.notes && (
                      <div className="mt-2 text-xs text-gray-500">{chain.notes}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Calendar */}
            <div className="bg-[#111] rounded-xl border border-gray-800 p-4">
              <h3 className="font-semibold text-white mb-3">📅 Launch Calendar Stats</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-black/30 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-green-400">{calendarStats.released}</div>
                  <div className="text-xs text-gray-500">Released</div>
                </div>
                <div className="bg-black/30 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-blue-400">{calendarStats.ready}</div>
                  <div className="text-xs text-gray-500">Ready</div>
                </div>
                <div className="bg-black/30 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-yellow-400">{calendarStats.pending}</div>
                  <div className="text-xs text-gray-500">Pending</div>
                </div>
                <div className="bg-black/30 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-gray-400">{calendarStats.total}</div>
                  <div className="text-xs text-gray-500">Total</div>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Quick Wins */}
          <div className="space-y-6">
            <div className="bg-[#111] rounded-xl border border-gray-800 overflow-hidden">
              <div className="px-4 py-3 bg-gradient-to-r from-green-900/50 to-emerald-900/50 border-b border-gray-800">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-green-300">🚀 Quick Wins (XS Effort)</h3>
                  <RealBadge source="Pipeline" />
                </div>
                <p className="text-xs text-gray-400">CAL-only integrations • ~1 week each</p>
              </div>
              <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
                {quickWins.map((chain) => (
                  <div 
                    key={chain.chainName} 
                    className="flex items-center justify-between p-3 bg-black/30 rounded-lg hover:bg-green-900/20 transition-colors cursor-pointer"
                    onClick={() => {
                      setSearchTerm(chain.chainName);
                      handleAssess();
                    }}
                  >
                    <div>
                      <div className="font-medium text-white">{chain.chainName}</div>
                      <div className="text-xs text-gray-500">{chain.deviceAppStatus}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs px-2 py-1 bg-green-900/50 text-green-400 rounded">
                        {chain.tShirtSize}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">{chain.status.replace('_', ' ')}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Initiate New */}
            <div className="bg-[#111] rounded-xl border border-red-900/30 p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-white">💡 Should We Initiate?</h3>
                <MockBadge tooltip="Suggestions are hardcoded - needs market data API" />
              </div>
              <p className="text-sm text-gray-400 mb-4">
                High-value chains not yet in our pipeline
              </p>
              <DataSourceIndicator 
                source="Hardcoded suggestions" 
                isMock={true} 
                mockReason="Needs CoinGecko/DeFiLlama API for real market data"
              />
              <div className="space-y-2 mt-3">
                {['Worldcoin', 'Sui Staking', 'Movement', 'Eclipse'].map((chain) => (
                  <div 
                    key={chain}
                    className="flex items-center justify-between p-2 bg-black/30 rounded hover:bg-blue-900/20 transition-colors cursor-pointer border border-red-900/20"
                    onClick={() => setSearchTerm(chain)}
                  >
                    <span className="text-gray-300">{chain}</span>
                    <span className="text-xs text-blue-400">→ Assess</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

