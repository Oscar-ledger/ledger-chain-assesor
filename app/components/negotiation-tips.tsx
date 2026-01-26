'use client';

import { TrendingUp, Clock, DollarSign, Target } from 'lucide-react';
import { RuleBasedAssessment } from '@/app/lib/rule-based-assessment';
import { generateNegotiationTips, NegotiationTip } from '@/app/lib/negotiation-tips';

interface NegotiationTipsProps {
  assessment: RuleBasedAssessment;
  chainName: string;
}

const categoryIcons = {
  timeline: Clock,
  cost: DollarSign,
  priority: Target,
  technical: TrendingUp,
};

const categoryLabels = {
  timeline: 'Timeline',
  cost: 'Cost',
  priority: 'Priority',
  technical: 'Technical',
};

export function NegotiationTips({ assessment, chainName }: NegotiationTipsProps) {
  const tips = generateNegotiationTips(assessment, chainName);

  const tipsByCategory = tips.reduce((acc, tip) => {
    if (!acc[tip.category]) {
      acc[tip.category] = [];
    }
    acc[tip.category].push(tip);
    return acc;
  }, {} as Record<string, NegotiationTip[]>);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Negotiation Tips</h3>

      <div className="space-y-6">
        {Object.entries(tipsByCategory).map(([category, categoryTips]) => {
          const Icon = categoryIcons[category as keyof typeof categoryIcons];
          const label = categoryLabels[category as keyof typeof categoryLabels];

          return (
            <div key={category}>
              <div className="flex items-center gap-2 mb-3">
                <Icon className="h-5 w-5 text-blue-600" />
                <h4 className="font-semibold text-gray-900">{label}</h4>
              </div>
              <div className="space-y-3">
                {categoryTips.map((tip, index) => (
                  <div
                    key={index}
                    className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100"
                  >
                    <p className="text-gray-900 font-medium mb-2">{tip.tip}</p>
                    <p className="text-sm text-gray-600 italic">{tip.reasoning}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

