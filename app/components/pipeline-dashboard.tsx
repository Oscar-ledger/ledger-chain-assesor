'use client';

import { useState } from 'react';
import { LEDGER_CHAINS, LEDGER_STATS, CATEGORY_COUNTS } from '@/app/lib/ledger-support';
import { INTEGRATION_PIPELINE, getPipelineStats, PipelineCandidate } from '@/app/lib/integration-pipeline';

interface AssessmentResult {
  chainName: string;
  complexity: string;
  estimatedWeeks: number;
  status: string;
  tier?: string;
}

export default function PipelineDashboard() {
  const [searchTerm, setSearchTerm] = useState('');
  const [assessmentResult, setAssessmentResult] = useState<AssessmentResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'pipeline' | 'supported' | 'assess'>('overview');

  const pipelineStats = getPipelineStats();

  const pipelineByStatus = {
    wip: INTEGRATION_PIPELINE.filter(c => c.status === 'WIP'),
    completed: INTEGRATION_PIPELINE.filter(c => c.status === 'COMPLETED'),
    techAssessment: INTEGRATION_PIPELINE.filter(c => c.status === 'TECH_ASSESSMENT'),
    parkingLot: INTEGRATION_PIPELINE.filter(c => c.status === 'PARKING_LOT'),
  };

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
      setAssessmentResult({
        chainName: searchTerm,
        complexity: data.complexity,
        estimatedWeeks: data.estimatedWeeks,
        status: data.whyThisComplexity?.[0] || 'Unknown',
        tier: data.chainType,
      });
    } catch (error) {
      console.error('Assessment failed:', error);
    }
    setLoading(false);
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'LOW': return 'text-green-600';
      case 'MEDIUM': return 'text-amber-600';
      case 'HIGH': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Integration Pipeline</h1>
              <p className="text-sm text-gray-500">Blockchain integration tracking</p>
            </div>
            <a href="/" className="text-sm text-gray-500 hover:text-gray-900">Back</a>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-6 gap-4 mb-6">
          {[
            { label: 'Chains in DB', value: LEDGER_STATS.totalChains, color: 'text-green-600' },
            { label: 'Feature Flagged', value: LEDGER_STATS.featureFlagged, color: 'text-amber-600' },
            { label: 'Enterprise', value: LEDGER_STATS.enterpriseSupported, color: 'text-blue-600' },
            { label: 'In Pipeline', value: pipelineStats.total, color: 'text-purple-600' },
            { label: 'Active WIP', value: pipelineStats.byStatus.wip, color: 'text-cyan-600' },
            { label: 'Tech Assessment', value: pipelineStats.byStatus.tech_assessment, color: 'text-orange-600' },
          ].map((stat, i) => (
            <div key={i} className="bg-gray-50 rounded-lg border border-gray-200 p-4 text-center">
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
          {(['overview', 'pipeline', 'supported', 'assess'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium rounded transition-colors ${
                activeTab === tab
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              {[
                { title: 'Work In Progress', items: pipelineByStatus.wip, color: 'blue' },
                { title: 'Tech Assessment', items: pipelineByStatus.techAssessment, color: 'amber' },
                { title: 'Assessment Complete', items: pipelineByStatus.completed, color: 'green' },
                { title: 'Candidates', items: pipelineByStatus.parkingLot, color: 'gray' },
              ].map((section) => (
                <div key={section.title} className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                  <h3 className={`font-medium text-${section.color}-700 mb-3 flex items-center gap-2`}>
                    <span className={`w-2 h-2 bg-${section.color}-500 rounded-full`}></span>
                    {section.title} ({section.items.length})
                  </h3>
                  <div className="space-y-1">
                    {section.items.slice(0, 6).map((chain) => (
                      <ChainRow key={chain.chainName} chain={chain} />
                    ))}
                    {section.items.length > 6 && (
                      <p className="text-xs text-gray-400 pt-1">+{section.items.length - 6} more</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
              <h3 className="font-medium text-gray-900 mb-3">Supported by Category</h3>
              <div className="grid grid-cols-6 gap-2">
                {Object.entries(CATEGORY_COUNTS).map(([category, count]) => (
                  <div key={category} className="bg-white rounded-lg border border-gray-200 p-2 text-center">
                    <div className="text-lg font-bold text-gray-900">{count}</div>
                    <div className="text-xs text-gray-500">{category}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pipeline' && (
          <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-700">Chain</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700">Tier</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700">Size</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {INTEGRATION_PIPELINE.map((chain) => (
                  <tr key={chain.chainName} className="hover:bg-gray-100">
                    <td className="px-4 py-3 font-medium text-gray-900">{chain.chainName}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded border ${
                        chain.tier === 'STANDARD' ? 'bg-green-100 text-green-700 border-green-200' :
                        chain.tier === 'ADVANCED' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                        'bg-red-100 text-red-700 border-red-200'
                      }`}>
                        {chain.tier}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        chain.status === 'WIP' ? 'bg-blue-100 text-blue-700' :
                        chain.status === 'TECH_ASSESSMENT' ? 'bg-amber-100 text-amber-700' :
                        chain.status === 'PARKING_LOT' ? 'bg-gray-100 text-gray-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {chain.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{chain.tShirtSize || '-'}</td>
                    <td className="px-4 py-3 text-gray-500 truncate max-w-xs">{chain.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'supported' && (
          <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
            <div className="p-3 border-b border-gray-200">
              <input
                type="text"
                placeholder="Filter chains..."
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gray-300"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="max-h-[500px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 border-b border-gray-200 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Blockchain</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Category</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Wallet</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Device</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Enterprise</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {Object.entries(LEDGER_CHAINS)
                    .filter(([name]) => name.toLowerCase().includes(searchTerm.toLowerCase()))
                    .map(([chainName, chain]) => (
                    <tr key={chainName} className="hover:bg-gray-100">
                      <td className="px-4 py-3 font-medium text-gray-900">{chainName}</td>
                      <td className="px-4 py-3 text-gray-500">{chain.category}</td>
                      <td className="px-4 py-3">
                        {chain.ledgerWallet === 'yes' ? (
                          <span className="text-green-600">Yes</span>
                        ) : chain.ledgerWallet === 'feature-flagged' ? (
                          <span className="text-amber-600">Flagged</span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {chain.deviceApp ? (
                          <span className="text-green-600">Yes</span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {chain.enterprise === 'yes' ? (
                          <span className="text-blue-600">Yes</span>
                        ) : chain.enterprise === 'soon' ? (
                          <span className="text-amber-600">Soon</span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'assess' && (
          <div className="max-w-xl">
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
              <h3 className="font-medium text-gray-900 mb-4">Quick Assessment</h3>
              <div className="flex gap-3 mb-4">
                <input
                  type="text"
                  placeholder="Enter chain name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAssess()}
                  className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-gray-300"
                />
                <button
                  onClick={handleAssess}
                  disabled={loading || !searchTerm.trim()}
                  className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Assessing...' : 'Assess'}
                </button>
              </div>

              {assessmentResult && (
                <div className="bg-white rounded-lg border border-gray-200 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900">{assessmentResult.chainName}</h4>
                    <span className={`font-bold ${getComplexityColor(assessmentResult.complexity)}`}>
                      {assessmentResult.complexity}
                    </span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Status:</span>
                      <span className="text-gray-900">{assessmentResult.status}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Estimated Time:</span>
                      <span className="text-gray-900">{assessmentResult.estimatedWeeks} weeks</span>
                    </div>
                    {assessmentResult.tier && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Tier:</span>
                        <span className="text-gray-900">{assessmentResult.tier}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ChainRow({ chain }: { chain: PipelineCandidate }) {
  const tierStyles = {
    STANDARD: 'bg-green-100 text-green-700',
    ADVANCED: 'bg-amber-100 text-amber-700',
    COMPLEX: 'bg-red-100 text-red-700',
  };

  return (
    <div className="flex items-center justify-between py-1.5 px-2 bg-white rounded border border-gray-100">
      <span className="text-sm text-gray-900">{chain.chainName}</span>
      <div className="flex items-center gap-2">
        {chain.tShirtSize && (
          <span className="text-xs text-gray-400">{chain.tShirtSize}</span>
        )}
        <span className={`text-xs px-1.5 py-0.5 rounded ${tierStyles[chain.tier]}`}>
          {chain.tier}
        </span>
      </div>
    </div>
  );
}
