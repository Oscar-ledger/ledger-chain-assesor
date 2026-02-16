'use client';

import { useState, useEffect } from 'react';
import { Code, Database, Zap, FileText } from 'lucide-react';
import { DebugPanel } from '@/app/components/debug-panel';
import { PromptTrackingData } from '@/app/types/assessment';
import { RuleBasedAssessment } from '@/app/lib/rule-based-assessment';
import { AssessmentResult } from '@/app/types/assessment';

interface DeveloperViewProps {
  assessmentId?: string;
  salesAssessment?: RuleBasedAssessment | null;
  techAssessment?: AssessmentResult | null;
  chainData?: any;
  chainName?: string;
}

export function DeveloperView({
  assessmentId,
  salesAssessment,
  techAssessment,
  chainData,
  chainName
}: DeveloperViewProps) {
  const [trackingData, setTrackingData] = useState<PromptTrackingData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (assessmentId) {
      fetchDebugData(assessmentId);
    }
  }, [assessmentId]);

  const fetchDebugData = async (id: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/assess/debug?assessmentId=${id}`);
      if (response.ok) {
        const data = await response.json();
        setTrackingData(data);
      }
    } catch (error) {
      console.error('Failed to fetch debug data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Code className="h-6 w-6 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">Developer View</h1>
        </div>
        <p className="text-gray-600">
          Complete debug information including system prompts, API calls, and technical architecture details.
        </p>
        {chainName && (
          <div className="mt-4 text-sm text-gray-500">
            Chain: <span className="font-semibold text-gray-900">{chainName}</span>
            {assessmentId && (
              <> | Assessment ID: <span className="font-mono text-xs">{assessmentId}</span></>
            )}
          </div>
        )}
      </div>

      {/* Technical Architecture Highlights */}
      {(salesAssessment || techAssessment) && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Zap className="h-5 w-5 text-yellow-600" />
            <h2 className="text-xl font-semibold text-gray-900">Technical Architecture</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {salesAssessment && (
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                  <Database className="h-4 w-4" />
                  Rule-Based Assessment
                </h3>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                  <div>
                    <span className="font-semibold text-gray-600">Complexity:</span>{' '}
                    <span className="font-mono text-gray-900">{salesAssessment.complexity}</span>
                    {' '}({salesAssessment.complexityScore}/100)
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Timeline:</span>{' '}
                    <span className="font-mono text-gray-900">{salesAssessment.estimatedWeeks} weeks</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Chain Type:</span>{' '}
                    <span className="font-mono text-gray-900">{salesAssessment.chainType}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Matched Rules:</span>
                    <ul className="list-disc list-inside mt-1 text-gray-700">
                      {salesAssessment.matchedRules.map((rule, i) => (
                        <li key={i} className="text-xs">{rule}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {techAssessment && (
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  AI Assessment
                </h3>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                  <div>
                    <span className="font-semibold text-gray-600">Complexity:</span>{' '}
                    <span className="font-mono text-gray-900">{techAssessment.complexity}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Timeframe:</span>{' '}
                    <span className="font-mono text-gray-900">{techAssessment.estimatedTimeframe}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Confidence:</span>{' '}
                    <span className="font-mono text-gray-900">{techAssessment.confidence}%</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Red Flags:</span>{' '}
                    <span className="text-gray-700">{techAssessment.redFlags.length}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Recommendations:</span>{' '}
                    <span className="text-gray-700">{techAssessment.recommendations.length}</span>
                  </div>
                </div>
              </div>
            )}

            {chainData && (
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-700">Blockchain Data</h3>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                  <div>
                    <span className="font-semibold text-gray-600">TVL:</span>{' '}
                    <span className="font-mono text-gray-900">{chainData.tvl || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Rank:</span>{' '}
                    <span className="font-mono text-gray-900">{chainData.rank || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Protocols:</span>{' '}
                    <span className="font-mono text-gray-900">{chainData.protocols || 'N/A'}</span>
                  </div>
                  {chainData.rpcUrl && (
                    <div>
                      <span className="font-semibold text-gray-600">RPC:</span>{' '}
                      <span className="font-mono text-xs text-gray-900 break-all">{chainData.rpcUrl}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Debug Panel */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Code className="h-5 w-5 text-purple-600" />
          <h2 className="text-xl font-semibold text-gray-900">Debug Information</h2>
        </div>
        
        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading debug data...</div>
        ) : (
          <DebugPanel trackingData={trackingData} />
        )}
      </div>
    </div>
  );
}

