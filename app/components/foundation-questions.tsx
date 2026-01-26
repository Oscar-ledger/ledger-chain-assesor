'use client';

import { useState } from 'react';
import { FileText, Copy, Check, Download } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { RuleBasedAssessment } from '@/app/lib/rule-based-assessment';
import { generateFoundationQuestions } from '@/app/lib/enhanced-prompts';

interface FoundationQuestionsProps {
  chainName: string;
  assessment: RuleBasedAssessment;
  missingInfo?: string[];
}

export function FoundationQuestions({
  chainName,
  assessment,
  missingInfo
}: FoundationQuestionsProps) {
  const [copied, setCopied] = useState(false);
  const questions = generateFoundationQuestions(chainName, assessment, missingInfo);

  const handleCopy = async () => {
    const text = questions.join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const text = `Foundation Questions for ${chainName}\n\n${questions.map((q, i) => `${i + 1}. ${q}`).join('\n\n')}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${chainName}-foundation-questions.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Foundation Questions</h3>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleCopy} variant="outline" size="sm">
            {copied ? (
              <>
                <Check className="h-4 w-4 mr-1" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-1" />
                Copy
              </>
            )}
          </Button>
          <Button onClick={handleDownload} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-1" />
            Download
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {questions.map((question, index) => (
          <div
            key={index}
            className="p-3 bg-gray-50 rounded-lg border border-gray-200"
          >
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-semibold">
                {index + 1}
              </span>
              <p className="text-gray-900 flex-1">{question}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 text-sm text-gray-500">
        {questions.length} questions generated based on {assessment.complexity} complexity assessment
      </div>
    </div>
  );
}

