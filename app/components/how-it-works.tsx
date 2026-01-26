'use client';

import { useState } from 'react';
import { LEDGER_STATS } from '@/app/lib/ledger-support';
import { getPipelineStats } from '@/app/lib/integration-pipeline';
import { DATA_SOURCES } from './data-status-banner';

type Section = 'overview' | 'flow' | 'data' | 'api' | 'confidence';

export default function HowItWorks() {
  const [activeSection, setActiveSection] = useState<Section>('overview');
  const stats = getPipelineStats();

  const sections: { id: Section; label: string; icon: string }[] = [
    { id: 'overview', label: 'Overview', icon: '🏗️' },
    { id: 'flow', label: 'Assessment Flow', icon: '🔄' },
    { id: 'data', label: 'Data Sources', icon: '📊' },
    { id: 'api', label: 'API Reference', icon: '🔌' },
    { id: 'confidence', label: 'Confidence Levels', icon: '🎯' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 bg-[#111]">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">How It Works</h1>
              <p className="text-sm text-gray-500">Technical documentation & architecture</p>
            </div>
            <a href="/sales" className="text-sm text-blue-400 hover:underline">← Back to Sales</a>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex gap-6">
          {/* Sidebar */}
          <nav className="w-64 flex-shrink-0">
            <div className="sticky top-6 space-y-1">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                    activeSection === section.id
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-600/50'
                      : 'hover:bg-gray-800 text-gray-400'
                  }`}
                >
                  <span>{section.icon}</span>
                  <span>{section.label}</span>
                </button>
              ))}
            </div>
          </nav>

          {/* Content */}
          <main className="flex-1 min-w-0">
            {/* Overview */}
            {activeSection === 'overview' && (
              <div className="space-y-6">
                <div className="bg-[#111] rounded-xl border border-gray-800 p-6">
                  <h2 className="text-xl font-bold text-white mb-4">System Architecture</h2>
                  <pre className="text-xs text-green-400 font-mono bg-black rounded-lg p-4 overflow-x-auto">
{`┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
├─────────────────────────────────────────────────────────────────┤
│  /sales         /roadmap        /config         /how            │
│  Opportunities  Pipeline View   CAL Generator   Documentation   │
└───────────┬─────────────┬─────────────┬─────────────┬───────────┘
            │             │             │             │
            ▼             ▼             ▼             ▼
┌─────────────────────────────────────────────────────────────────┐
│                         API LAYER                                │
├─────────────────────────────────────────────────────────────────┤
│  /api/sales-assess    /api/assess         /api/jira/create      │
│  (Deterministic)      (AI-Powered)        (Auto JIRA)           │
│  < 1 second           ~ 10 seconds        Instant               │
└───────────┬─────────────┬─────────────────────────────────────┬─┘
            │             │                                     │
            ▼             ▼                                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                       DATA SOURCES                               │
├─────────────────────────────────────────────────────────────────┤
│  INTERNAL:                    EXTERNAL:          AI:            │
│  ├── Ledger Support (91)      ├── ChainList      ├── OpenAI    │
│  ├── Pipeline (47)            ├── DeFiLlama      └── Gemini    │
│  ├── History (21)             └── CoinGecko (mock)              │
│  └── Rules (70+)                                                │
└─────────────────────────────────────────────────────────────────┘`}
                  </pre>
                </div>

                <div className="grid grid-cols-4 gap-4">
                  <div className="bg-[#111] rounded-xl border border-gray-800 p-4 text-center">
                    <div className="text-3xl font-bold text-green-400">{LEDGER_STATS.total}</div>
                    <div className="text-sm text-gray-500">Supported Chains</div>
                  </div>
                  <div className="bg-[#111] rounded-xl border border-gray-800 p-4 text-center">
                    <div className="text-3xl font-bold text-blue-400">{stats.total}</div>
                    <div className="text-sm text-gray-500">Pipeline Candidates</div>
                  </div>
                  <div className="bg-[#111] rounded-xl border border-gray-800 p-4 text-center">
                    <div className="text-3xl font-bold text-purple-400">21</div>
                    <div className="text-sm text-gray-500">Historical Records</div>
                  </div>
                  <div className="bg-[#111] rounded-xl border border-gray-800 p-4 text-center">
                    <div className="text-3xl font-bold text-yellow-400">70+</div>
                    <div className="text-sm text-gray-500">Rule Patterns</div>
                  </div>
                </div>

                <div className="bg-[#111] rounded-xl border border-gray-800 p-6">
                  <h2 className="text-xl font-bold text-white mb-4">Two-Stage Assessment</h2>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="bg-green-900/20 border border-green-800/50 rounded-lg p-4">
                      <h3 className="font-semibold text-green-400 mb-2">Stage 1: Deterministic</h3>
                      <ul className="space-y-2 text-sm text-gray-300">
                        <li>✅ Rule-based patterns</li>
                        <li>✅ Database lookups</li>
                        <li>✅ &lt; 1 second response</li>
                        <li>✅ 95% accuracy for known chains</li>
                        <li>✅ No AI, no hallucinations</li>
                      </ul>
                    </div>
                    <div className="bg-blue-900/20 border border-blue-800/50 rounded-lg p-4">
                      <h3 className="font-semibold text-blue-400 mb-2">Stage 2: AI-Powered</h3>
                      <ul className="space-y-2 text-sm text-gray-300">
                        <li>🤖 OpenAI GPT-4o / GPT-5</li>
                        <li>🤖 Gemini 1.5 Pro fallback</li>
                        <li>⏱️ ~10 second response</li>
                        <li>📊 85% accuracy for new chains</li>
                        <li>📝 Detailed technical analysis</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Flow */}
            {activeSection === 'flow' && (
              <div className="space-y-6">
                <div className="bg-[#111] rounded-xl border border-gray-800 p-6">
                  <h2 className="text-xl font-bold text-white mb-4">Assessment Query Chain</h2>
                  <div className="space-y-4">
                    {[
                      { step: 1, name: 'Ledger Support DB', desc: '91 supported chains', confidence: '98%', color: 'green' },
                      { step: 2, name: 'Integration History', desc: '21 completed integrations', confidence: '95%', color: 'green' },
                      { step: 3, name: 'Integration Pipeline', desc: '47 pipeline candidates', confidence: '80%', color: 'yellow' },
                      { step: 4, name: 'Rule-Based Patterns', desc: '70+ complexity rules', confidence: '50%', color: 'red' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                          item.color === 'green' ? 'bg-green-600' :
                          item.color === 'yellow' ? 'bg-yellow-600' : 'bg-red-600'
                        }`}>
                          {item.step}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-white">{item.name}</div>
                          <div className="text-sm text-gray-500">{item.desc}</div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                          item.color === 'green' ? 'bg-green-900/50 text-green-400' :
                          item.color === 'yellow' ? 'bg-yellow-900/50 text-yellow-400' :
                          'bg-red-900/50 text-red-400'
                        }`}>
                          {item.confidence} confidence
                        </div>
                        {i < 3 && <div className="text-gray-600">→</div>}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#111] rounded-xl border border-gray-800 p-6">
                  <h2 className="text-xl font-bold text-white mb-4">Sales Flow</h2>
                  <pre className="text-xs text-gray-400 font-mono bg-black rounded-lg p-4">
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
              <div className="space-y-6">
                <div className="bg-[#111] rounded-xl border border-gray-800 p-6">
                  <h2 className="text-xl font-bold text-white mb-4">Data Source Status</h2>
                  <div className="space-y-3">
                    {DATA_SOURCES.map((source) => (
                      <div 
                        key={source.name}
                        className={`flex items-center justify-between p-4 rounded-lg border ${
                          source.status === 'real' 
                            ? 'bg-green-900/10 border-green-800/30' 
                            : 'bg-red-900/10 border-red-800/30'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`w-3 h-3 rounded-full ${
                            source.status === 'real' ? 'bg-green-500' : 'bg-red-500 animate-pulse'
                          }`}></span>
                          <div>
                            <div className="font-medium text-white">{source.name}</div>
                            <div className="text-sm text-gray-500">{source.description}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-sm font-medium ${
                            source.status === 'real' ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {source.status === 'real' ? 'REAL' : 'MOCK'}
                          </div>
                          {source.file && (
                            <div className="text-xs text-gray-600 font-mono">{source.file}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* API */}
            {activeSection === 'api' && (
              <div className="space-y-6">
                {[
                  {
                    method: 'POST',
                    endpoint: '/api/sales-assess',
                    desc: 'Quick deterministic assessment',
                    ai: false,
                    speed: '< 1s',
                    request: '{ "chainName": "Monad" }',
                    response: `{
  "chainName": "Monad",
  "complexity": "LOW",
  "source": {
    "confidence": "HIGH",
    "confidencePercent": 98
  }
}`,
                  },
                  {
                    method: 'POST',
                    endpoint: '/api/assess',
                    desc: 'AI-powered technical assessment',
                    ai: true,
                    speed: '~10s',
                    request: '{ "chainName": "NewChain", "aiProvider": "openai" }',
                    response: 'Streaming response with detailed analysis...',
                  },
                  {
                    method: 'POST',
                    endpoint: '/api/jira/create-ticket',
                    desc: 'Auto-create JIRA ticket',
                    ai: false,
                    speed: '~2s',
                    request: `{
  "chainName": "Pharos",
  "complexity": "MEDIUM",
  "priority": "P2",
  "estimatedWeeks": 8
}`,
                    response: '{ "ticketKey": "LIVE-12345", "url": "..." }',
                  },
                ].map((api, i) => (
                  <div key={i} className="bg-[#111] rounded-xl border border-gray-800 overflow-hidden">
                    <div className="px-4 py-3 bg-gray-800/50 border-b border-gray-700 flex items-center gap-3">
                      <span className="px-2 py-1 bg-blue-600 rounded text-xs font-bold">{api.method}</span>
                      <code className="text-green-400 font-mono">{api.endpoint}</code>
                      <span className="ml-auto flex items-center gap-2">
                        {api.ai && <span className="px-2 py-0.5 bg-purple-900/50 text-purple-400 rounded text-xs">AI</span>}
                        <span className="text-gray-500 text-sm">{api.speed}</span>
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="text-gray-400 mb-4">{api.desc}</p>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-xs text-gray-500 mb-1">Request</div>
                          <pre className="bg-black rounded p-3 text-xs text-blue-300 font-mono overflow-x-auto">
                            {api.request}
                          </pre>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 mb-1">Response</div>
                          <pre className="bg-black rounded p-3 text-xs text-green-300 font-mono overflow-x-auto">
                            {api.response}
                          </pre>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Confidence */}
            {activeSection === 'confidence' && (
              <div className="space-y-6">
                <div className="bg-[#111] rounded-xl border border-gray-800 p-6">
                  <h2 className="text-xl font-bold text-white mb-4">Confidence Level System</h2>
                  <p className="text-gray-400 mb-6">
                    Every assessment shows a confidence level so sales knows whether to trust the data:
                  </p>
                  <div className="space-y-4">
                    <div className="bg-green-900/20 border border-green-800/50 rounded-lg p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">✅</span>
                        <span className="font-bold text-green-400">HIGH CONFIDENCE (95-98%)</span>
                      </div>
                      <p className="text-gray-300 mb-2">Data from verified internal sources</p>
                      <ul className="text-sm text-gray-400 space-y-1">
                        <li>• Ledger Support Database</li>
                        <li>• Historical integration records</li>
                        <li><strong className="text-green-400">→ SAFE to quote client</strong></li>
                      </ul>
                    </div>

                    <div className="bg-yellow-900/20 border border-yellow-800/50 rounded-lg p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">⚠️</span>
                        <span className="font-bold text-yellow-400">MEDIUM CONFIDENCE (70-85%)</span>
                      </div>
                      <p className="text-gray-300 mb-2">Data from pipeline or JIRA</p>
                      <ul className="text-sm text-gray-400 space-y-1">
                        <li>• Integration Pipeline (Confluence)</li>
                        <li>• JIRA tech assessment tickets</li>
                        <li><strong className="text-yellow-400">→ Confirm with tech team first</strong></li>
                      </ul>
                    </div>

                    <div className="bg-red-900/20 border border-red-800/50 rounded-lg p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">❓</span>
                        <span className="font-bold text-red-400">LOW CONFIDENCE (40-60%)</span>
                      </div>
                      <p className="text-gray-300 mb-2">Rule-based estimate for unknown chain</p>
                      <ul className="text-sm text-gray-400 space-y-1">
                        <li>• Pattern matching only</li>
                        <li>• No internal data available</li>
                        <li><strong className="text-red-400">→ Request tech assessment before quoting</strong></li>
                      </ul>
                    </div>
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

