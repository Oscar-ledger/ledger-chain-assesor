'use client';

import { useState, useEffect } from 'react';
import { Search, TrendingUp, Clock, CheckCircle, Flag, Building2 } from 'lucide-react';
import { 
  LEDGER_CHAINS, 
  LEDGER_STATS, 
  CATEGORY_COUNTS,
  getFeatureFlaggedChains,
  getEnterpriseChains,
  getSupportLabel
} from '@/app/lib/ledger-support';

interface Assessment {
  id: string;
  chainName: string;
  complexity: 'LOW' | 'MEDIUM' | 'HIGH';
  timestamp: string;
  estimatedWeeks: number;
  priority: string;
}

interface DashboardProps {
  onAssess: (chainName: string) => void;
  isLoading: boolean;
}

export function Dashboard({ onAssess, isLoading }: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [storedAssessments, setStoredAssessments] = useState<Assessment[]>([]);
  const [activeTab, setActiveTab] = useState<'recent' | 'flagged' | 'enterprise'>('recent');

  // Load assessments from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('assessments');
      if (stored) {
        setStoredAssessments(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load assessments:', e);
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onAssess(searchQuery.trim());
    }
  };

  const featureFlaggedChains = getFeatureFlaggedChains();
  const enterpriseChains = getEnterpriseChains();

  // Filter chains for search suggestions
  const searchSuggestions = searchQuery.length >= 2
    ? Object.keys(LEDGER_CHAINS)
        .filter(name => name.toLowerCase().includes(searchQuery.toLowerCase()))
        .slice(0, 5)
    : [];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-1">
          Chain Integration Assessment
        </h1>
        <p className="text-gray-500">
          Evaluate blockchain integration complexity • {LEDGER_STATS.totalChains} chains tracked
        </p>
      </div>

      {/* Search */}
      <div className="mb-8">
        <form onSubmit={handleSearch} className="relative max-w-2xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chain (e.g., Berachain, Monad, Sei)"
            className="w-full pl-10 pr-24 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-base"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !searchQuery.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Analyzing...' : 'Assess'}
          </button>
          
          {/* Search suggestions */}
          {searchSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
              {searchSuggestions.map(name => {
                const support = LEDGER_CHAINS[name];
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      setSearchQuery(name);
                      onAssess(name);
                    }}
                    className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center justify-between"
                  >
                    <span className="font-medium">{name}</span>
                    <span className="text-xs text-gray-500">{support.category}</span>
                  </button>
                );
              })}
            </div>
          )}
        </form>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4 mb-8">
        <div className="stat-card">
          <div className="stat-value">{LEDGER_STATS.totalChains}</div>
          <div className="stat-label">Total Chains</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{LEDGER_STATS.ledgerWalletSupported}</div>
          <div className="stat-label">In Ledger Live</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{LEDGER_STATS.featureFlagged}</div>
          <div className="stat-label">Feature Flagged</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{LEDGER_STATS.enterpriseSupported}</div>
          <div className="stat-label">Enterprise</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{CATEGORY_COUNTS.EVM}</div>
          <div className="stat-label">EVM Chains</div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-3 gap-6">
        {/* Left Column - Lists */}
        <div className="col-span-2 card">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('recent')}
              className={`px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
                activeTab === 'recent'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Clock className="h-4 w-4 inline mr-1.5" />
              Recent ({storedAssessments.length})
            </button>
            <button
              onClick={() => setActiveTab('flagged')}
              className={`px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
                activeTab === 'flagged'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Flag className="h-4 w-4 inline mr-1.5" />
              Feature Flagged ({featureFlaggedChains.length})
            </button>
            <button
              onClick={() => setActiveTab('enterprise')}
              className={`px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
                activeTab === 'enterprise'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Building2 className="h-4 w-4 inline mr-1.5" />
              Enterprise ({enterpriseChains.length})
            </button>
          </div>

          {/* Tab Content */}
          <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
            {activeTab === 'recent' && (
              storedAssessments.length > 0 ? (
                storedAssessments.map((assessment) => (
                  <button
                    key={assessment.id}
                    onClick={() => onAssess(assessment.chainName)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 text-left"
                  >
                    <div>
                      <div className="font-medium text-gray-900">{assessment.chainName}</div>
                      <div className="text-xs text-gray-500">
                        {new Date(assessment.timestamp).toLocaleDateString()} • {assessment.estimatedWeeks} weeks • {assessment.priority}
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 text-xs font-medium rounded badge-${assessment.complexity.toLowerCase()}`}>
                      {assessment.complexity}
                    </span>
                  </button>
                ))
              ) : (
                <div className="px-4 py-8 text-center text-gray-500">
                  No recent assessments. Search for a chain to get started.
                </div>
              )
            )}

            {activeTab === 'flagged' && (
              featureFlaggedChains.map((name) => {
                const support = LEDGER_CHAINS[name];
                return (
                  <button
                    key={name}
                    onClick={() => onAssess(name)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 text-left"
                  >
                    <div>
                      <div className="font-medium text-gray-900">{name}</div>
                      <div className="text-xs text-gray-500">{support.category}</div>
                    </div>
                    <span className="px-2 py-0.5 text-xs font-medium rounded bg-yellow-100 text-yellow-800">
                      Beta
                    </span>
                  </button>
                );
              })
            )}

            {activeTab === 'enterprise' && (
              enterpriseChains.map((name) => {
                const support = LEDGER_CHAINS[name];
                return (
                  <button
                    key={name}
                    onClick={() => onAssess(name)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 text-left"
                  >
                    <div>
                      <div className="font-medium text-gray-900">{name}</div>
                      <div className="text-xs text-gray-500">{support.category}</div>
                    </div>
                    <span className="px-2 py-0.5 text-xs font-medium rounded bg-purple-100 text-purple-800">
                      Enterprise
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column - Categories */}
        <div className="space-y-6">
          {/* Category Breakdown */}
          <div className="card p-4">
            <h3 className="font-medium text-gray-900 mb-3">By Category</h3>
            <div className="space-y-2">
              {Object.entries(CATEGORY_COUNTS).map(([category, count]) => (
                <div key={category} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{category}</span>
                  <span className="font-medium">{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Access */}
          <div className="card p-4">
            <h3 className="font-medium text-gray-900 mb-3">Popular Chains</h3>
            <div className="flex flex-wrap gap-2">
              {['Ethereum', 'Bitcoin', 'Solana', 'Polygon', 'Arbitrum', 'Optimism', 'Base', 'Avalanche C-Chain'].map(name => (
                <button
                  key={name}
                  onClick={() => onAssess(name)}
                  className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {/* Not Yet Supported */}
          <div className="card p-4">
            <h3 className="font-medium text-gray-900 mb-3">Assess New Chain</h3>
            <p className="text-xs text-gray-500 mb-3">
              Enter any chain name to get an integration assessment, even if not yet supported.
            </p>
            <div className="flex flex-wrap gap-2">
              {['Starknet', 'Movement', 'Fuel', 'Eclipse'].map(name => (
                <button
                  key={name}
                  onClick={() => onAssess(name)}
                  className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
