'use client';

import { useState } from 'react';
import { LEDGER_STATS } from '@/app/lib/ledger-support';
import { getPipelineStats } from '@/app/lib/integration-pipeline';
import { DATA_SOURCES } from './data-status-banner';

type Section = 'overview' | 'flow' | 'data' | 'api' | 'confidence';

export default function HowItWorks() {
  const [activeSection, setActiveSection] = useState<Section>('overview');
  const stats = getPipelineStats();

  const sections: { id: Section; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'flow', label: 'Assessment Flow' },
    { id: 'data', label: 'Data Sources' },
    { id: 'api', label: 'API Reference' },
    { id: 'confidence', label: 'Confidence Levels' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">How It Works</h1>
              <p className="text-sm text-gray-500">Technical documentation</p>
            </div>
            <a href="/" className="text-sm text-gray-500 hover:text-gray-900">Back</a>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex gap-8">
          {/* Sidebar */}
          <nav className="w-48 flex-shrink-0">
            <div className="sticky top-8 space-y-1">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full px-3 py-2 text-sm text-left rounded transition-colors ${
                    activeSection === section.id
                      ? 'bg-gray-100 text-gray-900 font-medium'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {section.label}
                </button>
              ))}
            </div>
          </nav>

          {/* Content */}
          <main className="flex-1 min-w-0">
            {/* Overview */}
            {activeSection === 'overview' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-lg font-medium text-gray-900 mb-4">System Architecture</h2>
                  <pre className="text-xs text-gray-600 font-mono bg-gray-50 rounded-lg p-4 overflow-x-auto border border-gray-200">
{`FRONTEND
────────────────────────────────────────────────────
/           /roadmap        /config         /how
Sales       Pipeline        CAL Gen         Docs
            │               │               │
            ▼               ▼               ▼
API LAYER
────────────────────────────────────────────────────
/api/sales-assess    /api/assess    /api/jira/create
(Deterministic)      (AI-Powered)   (Auto JIRA)
< 1 second           ~ 10 seconds   Instant
            │               │               │
            ▼               ▼               ▼
DATA SOURCES
────────────────────────────────────────────────────
INTERNAL:              EXTERNAL:       AI:
├── Ledger DB (${LEDGER_STATS.totalChains})     ├── ChainList   ├── OpenAI
├── Pipeline (47)      ├── DeFiLlama   └── Gemini
├── History (21)       └── CoinGecko
└── Rules (70+)`}
                  </pre>
                </div>

                <div className="grid grid-cols-4 gap-4">
                  {[
                    { value: LEDGER_STATS.totalChains, label: 'Chains in DB', color: 'text-green-600' },
                    { value: stats.total, label: 'Pipeline', color: 'text-blue-600' },
                    { value: 21, label: 'Historical', color: 'text-purple-600' },
                    { value: '70+', label: 'Rules', color: 'text-amber-600' },
                  ].map((stat, i) => (
                    <div key={i} className="text-center py-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                      <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
                    </div>
                  ))}
                </div>

                <div>
                  <h2 className="text-lg font-medium text-gray-900 mb-4">Two-Stage Assessment</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <h3 className="font-medium text-green-800 mb-2">Stage 1: Deterministic</h3>
                      <ul className="space-y-1 text-sm text-green-700">
                        <li>Rule-based patterns</li>
                        <li>Database lookups</li>
                        <li>&lt; 1 second response</li>
                        <li>95% accuracy for known chains</li>
                      </ul>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <h3 className="font-medium text-blue-800 mb-2">Stage 2: AI-Powered</h3>
                      <ul className="space-y-1 text-sm text-blue-700">
                        <li>OpenAI GPT-4o / GPT-5</li>
                        <li>Gemini 1.5 Pro fallback</li>
                        <li>~10 second response</li>
                        <li>Deep technical analysis</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Flow */}
            {activeSection === 'flow' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-lg font-medium text-gray-900 mb-4">Assessment Query Chain</h2>
                  <div className="space-y-3">
                    {[
                      { step: 1, name: 'Ledger Support DB', desc: `${LEDGER_STATS.totalChains} chains in app DB`, confidence: '98%', color: 'green' },
                      { step: 2, name: 'Integration History', desc: '21 completed integrations', confidence: '95%', color: 'green' },
                      { step: 3, name: 'Integration Pipeline', desc: '47 pipeline candidates', confidence: '80%', color: 'amber' },
                      { step: 4, name: 'Rule-Based Patterns', desc: '70+ complexity rules', confidence: '50%', color: 'red' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium text-white ${
                          item.color === 'green' ? 'bg-green-500' :
                          item.color === 'amber' ? 'bg-amber-500' : 'bg-red-500'
                        }`}>
                          {item.step}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{item.name}</div>
                          <div className="text-xs text-gray-500">{item.desc}</div>
                        </div>
                        <div className={`px-2 py-1 rounded text-xs font-medium ${
                          item.color === 'green' ? 'bg-green-100 text-green-700' :
                          item.color === 'amber' ? 'bg-amber-100 text-amber-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {item.confidence}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-medium text-gray-900 mb-4">Sales Flow</h2>
                  <pre className="text-xs text-gray-600 font-mono bg-gray-50 rounded-lg p-4 border border-gray-200">
{`1. Sales enters chain name
         ↓
2. Instant lookup in databases (< 50ms)
         ↓
3. If found → Return verified result (HIGH confidence)
         ↓
4. If not found → Apply rule patterns (MEDIUM/LOW confidence)
         ↓
5. Display result with confidence indicator
         ↓
6. One-click: [Create JIRA] [Copy Summary]`}
                  </pre>
                </div>
              </div>
            )}

            {/* Data Sources */}
            {activeSection === 'data' && (
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-4">Data Source Status</h2>
                <div className="space-y-2">
                  {DATA_SOURCES.map((source) => (
                    <div 
                      key={source.name}
                      className={`flex items-center justify-between p-3 rounded-lg border ${
                        source.status === 'real' 
                          ? 'bg-green-50 border-green-200' 
                          : 'bg-red-50 border-red-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-2 h-2 rounded-full ${
                          source.status === 'real' ? 'bg-green-500' : 'bg-red-500'
                        }`}></span>
                        <div>
                          <div className="font-medium text-gray-900 text-sm">{source.name}</div>
                          <div className="text-xs text-gray-500">{source.description}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-xs font-medium ${
                          source.status === 'real' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {source.status === 'real' ? 'REAL' : 'MOCK'}
                        </div>
                        {source.file && (
                          <div className="text-xs text-gray-400 font-mono">{source.file}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* API */}
            {activeSection === 'api' && (
              <div className="space-y-4">
                <h2 className="text-lg font-medium text-gray-900 mb-4">API Reference</h2>
                {[
                  {
                    method: 'POST',
                    endpoint: '/api/sales-assess',
                    desc: 'Quick deterministic assessment',
                    speed: '< 1s',
                    request: '{ "chainName": "Monad" }',
                  },
                  {
                    method: 'POST',
                    endpoint: '/api/assess',
                    desc: 'AI-powered technical assessment',
                    speed: '~10s',
                    request: '{ "chainName": "NewChain" }',
                  },
                  {
                    method: 'POST',
                    endpoint: '/api/jira/create-ticket',
                    desc: 'Auto-create JIRA ticket',
                    speed: '~2s',
                    request: '{ "chainName": "Pharos", "complexity": "MEDIUM" }',
                  },
                ].map((api, i) => (
                  <div key={i} className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                    <div className="px-4 py-2 border-b border-gray-200 flex items-center gap-3">
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">{api.method}</span>
                      <code className="text-sm text-gray-900 font-mono">{api.endpoint}</code>
                      <span className="ml-auto text-xs text-gray-500">{api.speed}</span>
                    </div>
                    <div className="p-4">
                      <p className="text-sm text-gray-600 mb-2">{api.desc}</p>
                      <pre className="bg-white rounded p-2 text-xs text-gray-700 font-mono border border-gray-200">
                        {api.request}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Confidence */}
            {activeSection === 'confidence' && (
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-4">Confidence Level System</h2>
                <p className="text-sm text-gray-600 mb-6">
                  Every assessment shows a confidence level so sales knows whether to trust the data.
                </p>
                <div className="space-y-3">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="font-medium text-green-800 mb-1">HIGH CONFIDENCE (95-98%)</div>
                    <p className="text-sm text-green-700 mb-2">Data from verified internal sources</p>
                    <div className="text-xs text-green-600">Safe to quote client</div>
                  </div>

                  <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                    <div className="font-medium text-amber-800 mb-1">MEDIUM CONFIDENCE (70-85%)</div>
                    <p className="text-sm text-amber-700 mb-2">Data from pipeline or JIRA</p>
                    <div className="text-xs text-amber-600">Confirm with tech team first</div>
                  </div>

                  <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                    <div className="font-medium text-red-800 mb-1">LOW CONFIDENCE (40-60%)</div>
                    <p className="text-sm text-red-700 mb-2">Rule-based estimate for unknown chain</p>
                    <div className="text-xs text-red-600">Request tech assessment before quoting</div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
