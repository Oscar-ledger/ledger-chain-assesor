'use client';

import { useState } from 'react';
import { MockBadge, RealBadge } from './data-status-banner';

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
  chainType?: string;
  status?: string;
  jiraTicket?: string;
  tShirtSize?: string;
  isSupported?: boolean;
  isPipeline?: boolean;
  pipelineStatus?: string;
  whyThisComplexity?: string[];
  source?: SourceInfo;
  /** Stage 1 rule-based: firmware relevance and whether engineering sign-off is required */
  firmwareRelevance?: 'none' | 'low' | 'medium' | 'high';
  requiresFirmwareSignOff?: boolean;
}

interface AssessmentResultCardProps {
  result: AssessmentResult;
  onClose?: () => void;
}

export function AssessmentResultCard({ result, onClose }: AssessmentResultCardProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const [creatingJira, setCreatingJira] = useState(false);
  const [jiraResult, setJiraResult] = useState<{ success: boolean; ticketKey?: string; error?: string } | null>(null);

  const complexityColors = {
    LOW: 'bg-green-500/20 text-green-400 border-green-500/50',
    MEDIUM: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
    HIGH: 'bg-orange-500/20 text-orange-400 border-orange-500/50',
    CRITICAL: 'bg-red-500/20 text-red-400 border-red-500/50',
  };

  const confidenceColors = {
    HIGH: 'bg-green-500/20 text-green-400 border-green-500/50',
    MEDIUM: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
    LOW: 'bg-red-500/20 text-red-400 border-red-500/50',
  };

  const confidenceIcons = {
    HIGH: '✅',
    MEDIUM: '⚠️',
    LOW: '❓',
  };

  const statusIcon = result.isSupported 
    ? '✅' 
    : result.isPipeline 
      ? '🔄' 
      : '🔍';

  const statusText = result.isSupported
    ? 'Already Supported'
    : result.isPipeline
      ? `Pipeline: ${result.pipelineStatus || 'In Progress'}`
      : 'New Chain';

  // Create JIRA ticket directly via API
  const createJiraTicket = async () => {
    setCreatingJira(true);
    setJiraResult(null);
    
    try {
      const response = await fetch('/api/jira/create-ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chainName: result.chainName,
          complexity: result.complexity || 'MEDIUM',
          priority: result.complexity === 'HIGH' || result.complexity === 'CRITICAL' ? 'P1' : 'P2',
          estimatedWeeks: result.estimatedWeeks || 8,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok && data.ticketKey) {
        setJiraResult({ success: true, ticketKey: data.ticketKey });
      } else {
        setJiraResult({ success: false, error: data.error || 'JIRA not configured' });
        await openJiraCreate();
      }
    } catch (error) {
      setJiraResult({ success: false, error: 'Network error' });
      await openJiraCreate();
    }
    
    setCreatingJira(false);
  };

  // Generate JIRA ticket description
  const generateJiraDescription = () => {
    return `h2. Chain Integration Request: ${result.chainName}

h3. Assessment Summary
||Field||Value||
|Chain|${result.chainName}|
|Complexity|${result.complexity || 'TBD'}|
|Estimated Weeks|${result.estimatedWeeks || 'TBD'}|
|T-Shirt Size|${result.tShirtSize || 'TBD'}|
|Chain Type|${result.chainType || 'Unknown'}|

h3. Status
${result.isSupported 
  ? '✅ Already supported in Ledger'
  : result.isPipeline
    ? `🔄 In pipeline: ${result.pipelineStatus || 'WIP'}`
    : '🆕 New chain - requires tech assessment'}

h3. Why This Complexity
${(result.whyThisComplexity || ['Pending analysis']).map(r => `* ${r}`).join('\n')}

h3. Next Steps
# Technical assessment (if new chain)
# Scoping and prioritization
# Development kickoff`;
  };

  // Copy to clipboard helper
  const copyToClipboard = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  // Open JIRA create page and copy description so user can paste (URL params are unreliable in Jira Cloud)
  const openJiraCreate = async () => {
    const description = generateJiraDescription();
    await navigator.clipboard.writeText(description);
    window.open('https://ledgerhq.atlassian.net/secure/CreateIssue.jspa', '_blank');
  };

  return (
    <div className="bg-[#0a0a0a] border border-gray-800 rounded-xl overflow-hidden max-w-2xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{statusIcon}</span>
          <div>
            <h2 className="text-xl font-bold text-white">{result.chainName}</h2>
            <p className="text-sm text-gray-400">{statusText}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${complexityColors[result.complexity] || complexityColors.MEDIUM}`}>
            {result.complexity || 'TBD'}
          </span>
          {onClose && (
            <button onClick={onClose} className="text-gray-500 hover:text-white p-1">✕</button>
          )}
        </div>
      </div>

      {/* Confidence Banner - THE KEY FOR SALES TRUST */}
      {result.source && (
        <div className={`px-6 py-3 border-b border-gray-800 ${
          result.source.confidence === 'HIGH' ? 'bg-green-900/20' :
          result.source.confidence === 'MEDIUM' ? 'bg-yellow-900/20' :
          'bg-red-900/20'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xl">{confidenceIcons[result.source.confidence]}</span>
              <div>
                <div className="flex items-center gap-2">
                  <span className={`font-semibold ${
                    result.source.confidence === 'HIGH' ? 'text-green-400' :
                    result.source.confidence === 'MEDIUM' ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {result.source.confidence} CONFIDENCE
                  </span>
                  <span className="text-gray-500">•</span>
                  <span className="text-gray-400 text-sm">{result.source.confidencePercent}%</span>
                </div>
                <div className="text-sm text-gray-400">
                  Source: {result.source.primary}
                  {result.source.secondary && ` • ${result.source.secondary}`}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="flex gap-1">
                {result.source.verifiedBy?.map((v, i) => (
                  <span key={i} className="px-2 py-0.5 bg-black/30 rounded text-xs text-gray-400">
                    {v}
                  </span>
                ))}
              </div>
              {result.source.lastUpdated && (
                <div className="text-xs text-gray-500 mt-1">Updated: {result.source.lastUpdated}</div>
              )}
            </div>
          </div>
          {result.source.warning && (
            <div className="mt-2 text-sm text-yellow-400 bg-yellow-900/20 px-3 py-1.5 rounded">
              {result.source.warning}
            </div>
          )}
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4 p-6 border-b border-gray-800">
        <div className="text-center">
          <div className="text-2xl font-bold text-white">
            {result.estimatedWeeks > 0 ? result.estimatedWeeks : '—'}
          </div>
          <div className="text-xs text-gray-500">weeks</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-white">
            {result.tShirtSize || '—'}
          </div>
          <div className="text-xs text-gray-500">effort</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-white">
            {result.chainType || '—'}
          </div>
          <div className="text-xs text-gray-500">type</div>
        </div>
      </div>

      {/* Firmware / Engineering sign-off */}
      {(result.firmwareRelevance || result.requiresFirmwareSignOff) && (
        <div className="px-6 py-3 border-b border-gray-800 bg-amber-900/10">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-amber-400">Device app / firmware:</span>
            {result.firmwareRelevance && result.firmwareRelevance !== 'none' && (
              <span className="text-gray-300">impact {result.firmwareRelevance}</span>
            )}
            {result.requiresFirmwareSignOff && (
              <span className="font-medium text-amber-300">— requires engineering sign-off before production</span>
            )}
          </div>
        </div>
      )}

      {/* Why This Complexity */}
      {result.whyThisComplexity && result.whyThisComplexity.length > 0 && (
        <div className="px-6 py-4 border-b border-gray-800">
          <h3 className="text-sm font-semibold text-gray-400 mb-2 flex items-center gap-2">
            Analysis
            <RealBadge source="Rule-based + Pipeline" />
          </h3>
          <ul className="space-y-1">
            {result.whyThisComplexity.slice(0, 6).map((reason, i) => (
              <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                <span className="text-gray-600">•</span>
                {reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Buttons */}
      <div className="p-6">
        <h3 className="text-sm font-semibold text-gray-400 mb-3">Quick Actions</h3>
        
        {/* JIRA Result Banner */}
        {jiraResult && (
          <div className={`mb-4 p-3 rounded-lg ${jiraResult.success ? 'bg-green-900/30 border border-green-700' : 'bg-yellow-900/30 border border-yellow-700'}`}>
            {jiraResult.success ? (
              <div className="flex items-center justify-between">
                <span className="text-green-400">✅ JIRA ticket created!</span>
                <a
                  href={`https://ledgerhq.atlassian.net/browse/${jiraResult.ticketKey}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-sm text-white font-medium"
                >
                  Open {jiraResult.ticketKey} →
                </a>
              </div>
            ) : (
              <span className="text-yellow-400">Details copied to clipboard — paste into the new Jira issue.</span>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          {/* Primary: Create JIRA Ticket (or view existing) */}
          {result.jiraTicket ? (
            <a
              href={`https://ledgerhq.atlassian.net/browse/${result.jiraTicket}`}
              target="_blank"
              rel="noopener noreferrer"
              className="col-span-2 flex items-center justify-center gap-2 px-4 py-4 bg-green-600/30 hover:bg-green-600/40 border border-green-500 rounded-lg text-green-300 font-medium transition-colors"
            >
              <span>🎫</span>
              <span>View JIRA: {result.jiraTicket}</span>
              <span className="text-green-500">→</span>
            </a>
          ) : (
            <button
              onClick={createJiraTicket}
              disabled={creatingJira}
              className="col-span-2 flex items-center justify-center gap-2 px-4 py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 rounded-lg text-white font-medium transition-colors"
            >
              {creatingJira ? (
                <>
                  <span className="animate-spin">⏳</span>
                  <span>Creating ticket...</span>
                </>
              ) : (
                <>
                  <span>🎫</span>
                  <span>Create JIRA Ticket</span>
                </>
              )}
            </button>
          )}

          {/* Copy Summary */}
          <button
            onClick={() => copyToClipboard(`${result.chainName} - ${result.complexity} complexity, ~${result.estimatedWeeks} weeks`, 'summary')}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-700/50 hover:bg-gray-700 border border-gray-600 rounded-lg text-gray-300 transition-colors"
          >
            <span>📋</span>
            <span>{copied === 'summary' ? '✓ Copied!' : 'Copy Summary'}</span>
          </button>

          {/* Copy JIRA Description (for manual paste) */}
          <button
            onClick={() => copyToClipboard(generateJiraDescription(), 'jira')}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-700/50 hover:bg-gray-700 border border-gray-600 rounded-lg text-gray-300 transition-colors"
          >
            <span>📝</span>
            <span>{copied === 'jira' ? '✓ Copied!' : 'Copy Details'}</span>
          </button>
        </div>
      </div>

      {/* Footer hint */}
      <div className="px-6 py-3 bg-gray-900/50 border-t border-gray-800">
        <p className="text-xs text-gray-500 text-center">
          💡 All actions work with available data • No fields required
        </p>
      </div>
    </div>
  );
}

/**
 * Minimal inline action bar for quick results
 */
export function AssessmentActionBar({ 
  chainName, 
  complexity, 
  weeks 
}: { 
  chainName: string; 
  complexity: string; 
  weeks: number; 
}) {
  const [copied, setCopied] = useState(false);

  const quickSummary = `${chainName}: ${complexity} complexity, ~${weeks} weeks`;

  const copy = async () => {
    await navigator.clipboard.writeText(quickSummary);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex items-center gap-2 mt-3">
      <button
        onClick={copy}
        className="text-xs px-2 py-1 bg-gray-800 hover:bg-gray-700 rounded text-gray-400"
      >
        {copied ? '✓' : '📋'} Copy
      </button>
      <a
        href={`mailto:?subject=Ledger Integration - ${chainName}&body=${encodeURIComponent(`Hi,\n\nRegarding ${chainName} integration:\n• Complexity: ${complexity}\n• Timeline: ~${weeks} weeks\n\nBest regards`)}`}
        className="text-xs px-2 py-1 bg-gray-800 hover:bg-gray-700 rounded text-gray-400"
      >
        📧 Email
      </a>
    </div>
  );
}

