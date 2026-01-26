'use client';

import { useState } from 'react';
import { Users, FileText, Ticket } from 'lucide-react';
import { SalesResults } from '@/app/components/sales-results';
import { DocumentSearch } from '@/app/components/document-search';
import { FoundationQuestions } from '@/app/components/foundation-questions';
import { NegotiationTips } from '@/app/components/negotiation-tips';
import { FeedbackForm } from '@/app/components/feedback-form';
import { Button } from '@/app/components/ui/button';
import { RuleBasedAssessment } from '@/app/lib/rule-based-assessment';
import { AssessmentResult } from '@/app/types/assessment';
import { DocumentSource } from '@/app/types/assessment';
import toast from 'react-hot-toast';

interface SalesViewProps {
  chainName: string;
  salesAssessment: RuleBasedAssessment | null;
  techAssessment: AssessmentResult | null;
  chainData: any;
  assessmentId?: string;
  onNewAssessment: () => void;
  onDetailedAssessment: () => void;
}

export function SalesView({
  chainName,
  salesAssessment,
  techAssessment,
  chainData,
  assessmentId,
  onNewAssessment,
  onDetailedAssessment,
}: SalesViewProps) {
  const [documents, setDocuments] = useState<DocumentSource[]>([]);
  const [jiraTicketUrl, setJiraTicketUrl] = useState<string | null>(null);
  const [creatingJira, setCreatingJira] = useState(false);

  const handleDocumentsFound = (sources: DocumentSource[]) => {
    setDocuments(sources);
  };

  const handleCreateJiraTicket = async () => {
    if (!salesAssessment) {
      toast.error('Assessment data required');
      return;
    }

    setCreatingJira(true);
    try {
      const response = await fetch('/api/jira/create-ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chainName,
          complexity: salesAssessment.complexity,
          priority: salesAssessment.recommendedPriority,
          estimatedWeeks: salesAssessment.estimatedWeeks,
          assessmentId,
        }),
      });

      if (!response.ok) throw new Error('Failed to create JIRA ticket');

      const data = await response.json();
      setJiraTicketUrl(data.ticketUrl || data.ticketKey);
      toast.success('JIRA ticket created successfully!');
    } catch (error) {
      console.error('JIRA creation error:', error);
      toast.error('Failed to create JIRA ticket');
    } finally {
      setCreatingJira(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Users className="h-6 w-6 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">Sales View</h1>
        </div>
        <p className="text-gray-600">
          Streamlined workflow for sales conversations with foundation teams.
        </p>
      </div>

      {/* Initial Assessment */}
      {salesAssessment && chainData && (
        <div className="space-y-6">
          <SalesResults
            assessment={salesAssessment}
            chainData={chainData}
            onNewAssessment={onNewAssessment}
            onDetailedAssessment={onDetailedAssessment}
          />

          {/* Document Search */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <DocumentSearch
              chainName={chainName}
              onDocumentsFound={handleDocumentsFound}
            />
          </div>

          {/* Foundation Questions */}
          <FoundationQuestions
            chainName={chainName}
            assessment={salesAssessment}
          />

          {/* Negotiation Tips */}
          <NegotiationTips
            assessment={salesAssessment}
            chainName={chainName}
          />

          {/* JIRA Ticket Creation */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Ticket className="h-5 w-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">JIRA Integration</h3>
              </div>
            </div>

            {jiraTicketUrl ? (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-800 mb-2">
                  ✓ JIRA ticket created successfully
                </p>
                <a
                  href={jiraTicketUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View Ticket →
                </a>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Create a JIRA ticket with assessment summary for tracking.
                </p>
                <Button
                  onClick={handleCreateJiraTicket}
                  disabled={creatingJira}
                  className="w-full"
                >
                  <Ticket className="h-4 w-4 mr-2" />
                  {creatingJira ? 'Creating Ticket...' : 'Create JIRA Ticket'}
                </Button>
              </div>
            )}
          </div>

          {/* User Feedback */}
          <FeedbackForm
            assessmentId={assessmentId}
            chainName={chainName}
          />
        </div>
      )}

      {/* Technical Assessment Results */}
      {techAssessment && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-5 w-5 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-900">Technical Assessment</h2>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-sm font-semibold text-gray-700">Complexity:</span>{' '}
              <span className="text-gray-900">{techAssessment.complexity}</span>
            </div>
            <div>
              <span className="text-sm font-semibold text-gray-700">Timeframe:</span>{' '}
              <span className="text-gray-900">{techAssessment.estimatedTimeframe}</span>
            </div>
            <div>
              <span className="text-sm font-semibold text-gray-700">Confidence:</span>{' '}
              <span className="text-gray-900">{techAssessment.confidence}%</span>
            </div>

            {techAssessment.redFlags.length > 0 && (
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-2">Red Flags:</div>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                  {techAssessment.redFlags.map((flag, i) => (
                    <li key={i}>{flag}</li>
                  ))}
                </ul>
              </div>
            )}

            {techAssessment.recommendations.length > 0 && (
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-2">Recommendations:</div>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                  {techAssessment.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

