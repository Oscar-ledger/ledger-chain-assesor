'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, Copy, Check } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { PromptTrackingData } from '@/app/types/assessment';

interface DebugPanelProps {
  trackingData: PromptTrackingData | null;
}

interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function CollapsibleSection({ title, children, defaultOpen = false }: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border border-gray-200 rounded-lg mb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <span className="font-medium text-gray-900">{title}</span>
        {isOpen ? (
          <ChevronDown className="h-5 w-5 text-gray-500" />
        ) : (
          <ChevronRight className="h-5 w-5 text-gray-500" />
        )}
      </button>
      {isOpen && (
        <div className="p-4 bg-white">
          {children}
        </div>
      )}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button
      onClick={handleCopy}
      variant="outline"
      size="sm"
      className="absolute top-2 right-2"
    >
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
  );
}

export function DebugPanel({ trackingData }: DebugPanelProps) {
  if (!trackingData) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center text-gray-500">
        No debug data available. Run an assessment to see debug information.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <CollapsibleSection title="System Prompt" defaultOpen={true}>
        <div className="relative">
          <CopyButton text={trackingData.systemPrompt} />
          <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm font-mono">
            {trackingData.systemPrompt || 'No system prompt available'}
          </pre>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="User Prompt">
        <div className="relative">
          <CopyButton text={trackingData.userPrompt} />
          <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm font-mono max-h-96 overflow-y-auto">
            {trackingData.userPrompt || 'No user prompt available'}
          </pre>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Input Data">
        <div className="relative">
          <CopyButton text={JSON.stringify(trackingData.inputData, null, 2)} />
          <pre className="bg-gray-900 text-blue-400 p-4 rounded-lg overflow-x-auto text-sm font-mono max-h-96 overflow-y-auto">
            {JSON.stringify(trackingData.inputData, null, 2)}
          </pre>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="API Calls">
        <div className="space-y-4">
          {trackingData.apiCalls.map((call, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="font-mono text-sm font-semibold text-gray-900">
                    {call.method} {call.endpoint}
                  </span>
                  <span className="text-xs text-gray-500 ml-2">
                    {new Date(call.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
              
              <div className="mt-3 space-y-3">
                <div>
                  <div className="text-xs font-semibold text-gray-600 mb-1">Request:</div>
                  <pre className="bg-gray-900 text-yellow-400 p-3 rounded text-xs font-mono overflow-x-auto max-h-48 overflow-y-auto">
                    {JSON.stringify(call.request, null, 2)}
                  </pre>
                </div>
                
                {call.response && (
                  <div>
                    <div className="text-xs font-semibold text-gray-600 mb-1">Response:</div>
                    <pre className="bg-gray-900 text-green-400 p-3 rounded text-xs font-mono overflow-x-auto max-h-48 overflow-y-auto">
                      {JSON.stringify(call.response, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Response Stream">
        <div className="relative">
          <CopyButton text={trackingData.responseChunks.join('')} />
          <div className="bg-gray-900 text-cyan-400 p-4 rounded-lg overflow-x-auto text-sm font-mono max-h-96 overflow-y-auto">
            {trackingData.responseChunks.length > 0 ? (
              trackingData.responseChunks.map((chunk, index) => (
                <span key={index}>{chunk}</span>
              ))
            ) : (
              <span className="text-gray-500">No response chunks yet</span>
            )}
          </div>
          <div className="mt-2 text-xs text-gray-500">
            {trackingData.responseChunks.length} chunks received
          </div>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Metadata">
        <div className="space-y-2 text-sm">
          <div>
            <span className="font-semibold text-gray-700">Timestamp:</span>{' '}
            <span className="text-gray-600">
              {new Date(trackingData.timestamp).toLocaleString()}
            </span>
          </div>
          <div>
            <span className="font-semibold text-gray-700">API Calls:</span>{' '}
            <span className="text-gray-600">{trackingData.apiCalls.length}</span>
          </div>
          <div>
            <span className="font-semibold text-gray-700">Response Chunks:</span>{' '}
            <span className="text-gray-600">{trackingData.responseChunks.length}</span>
          </div>
        </div>
      </CollapsibleSection>
    </div>
  );
}

