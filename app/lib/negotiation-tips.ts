/**
 * NEGOTIATION TIPS GENERATOR
 * 
 * Generates negotiation tips based on assessment complexity, market opportunity, and historical data
 */

import { ComplexityLevel } from '@/app/types/assessment';
import { RuleBasedAssessment } from '@/app/lib/rule-based-assessment';

export interface NegotiationTip {
  category: 'timeline' | 'cost' | 'priority' | 'technical';
  tip: string;
  reasoning: string;
}

/**
 * Generate negotiation tips based on assessment
 */
export function generateNegotiationTips(
  assessment: RuleBasedAssessment,
  chainName: string
): NegotiationTip[] {
  const tips: NegotiationTip[] = [];

  // Timeline tips
  if (assessment.complexity === 'LOW') {
    tips.push({
      category: 'timeline',
      tip: `Emphasize the quick turnaround: ${assessment.estimatedWeeks} weeks is fast for blockchain integration.`,
      reasoning: 'LOW complexity chains typically integrate quickly, making this a competitive advantage.',
    });
    tips.push({
      category: 'timeline',
      tip: 'Highlight that this is a standard integration with proven patterns.',
      reasoning: 'EVM/standard chains have well-established integration paths.',
    });
  } else if (assessment.complexity === 'MEDIUM') {
    tips.push({
      category: 'timeline',
      tip: `Set expectations: ${assessment.estimatedWeeks} weeks is realistic for this complexity level.`,
      reasoning: 'MEDIUM complexity requires custom work but follows established patterns.',
    });
    tips.push({
      category: 'timeline',
      tip: 'Mention that similar chains (Cosmos, Solana) took comparable time.',
      reasoning: 'Historical data shows consistent timelines for similar complexity.',
    });
  } else {
    tips.push({
      category: 'timeline',
      tip: `Be transparent: ${assessment.estimatedWeeks} weeks reflects the significant R&D required.`,
      reasoning: 'HIGH complexity chains require novel solutions and extensive testing.',
    });
    tips.push({
      category: 'timeline',
      tip: 'Emphasize the value of thorough integration over speed.',
      reasoning: 'Quality and security are paramount for complex integrations.',
    });
  }

  // Cost tips
  const costMatch = assessment.estimatedCost.match(/\$(\d+)K/);
  const costValue = costMatch ? parseInt(costMatch[1]) : null;

  if (costValue) {
    if (costValue <= 30) {
      tips.push({
        category: 'cost',
        tip: `Highlight cost efficiency: $${costValue}K is competitive for blockchain integration.`,
        reasoning: 'Low cost reflects standard implementation patterns.',
      });
    } else if (costValue <= 60) {
      tips.push({
        category: 'cost',
        tip: `Frame as investment: $${costValue}K for a complete integration is reasonable.`,
        reasoning: 'Medium cost reflects custom development needs.',
      });
    } else {
      tips.push({
        category: 'cost',
        tip: `Justify investment: $${costValue}K reflects the R&D and security requirements.`,
        reasoning: 'High cost reflects significant engineering effort.',
      });
    }
  }

  // Priority tips
  if (assessment.recommendedPriority === 'P0') {
    tips.push({
      category: 'priority',
      tip: 'This is a P0 priority - emphasize strategic importance and market opportunity.',
      reasoning: 'P0 indicates high business value and technical feasibility.',
    });
  } else if (assessment.recommendedPriority === 'P1') {
    tips.push({
      category: 'priority',
      tip: 'P1 priority indicates strong business case with manageable complexity.',
      reasoning: 'P1 balances opportunity and effort effectively.',
    });
  }

  // Market opportunity tips
  if (assessment.marketOpportunity === 'CRITICAL' || assessment.marketOpportunity === 'HIGH') {
    tips.push({
      category: 'priority',
      tip: `Strong market opportunity (${assessment.marketOpportunity}) - emphasize competitive advantage.`,
      reasoning: 'High market opportunity justifies investment.',
    });
  }

  // Technical tips
  if (assessment.complexity === 'LOW') {
    tips.push({
      category: 'technical',
      tip: 'Emphasize proven technology stack and established patterns.',
      reasoning: 'Standard implementations reduce risk.',
    });
  } else if (assessment.complexity === 'MEDIUM') {
    tips.push({
      category: 'technical',
      tip: 'Highlight custom development capabilities while managing expectations.',
      reasoning: 'Custom work requires expertise but is achievable.',
    });
  } else {
    tips.push({
      category: 'technical',
      tip: 'Emphasize Ledger\'s expertise in complex integrations and security.',
      reasoning: 'Complex integrations showcase technical capabilities.',
    });
  }

  // Red flags to address
  if (assessment.redFlags && assessment.redFlags.length > 0) {
    tips.push({
      category: 'technical',
      tip: `Be prepared to discuss: ${assessment.redFlags.slice(0, 2).join(', ')}`,
      reasoning: 'Addressing concerns proactively builds trust.',
    });
  }

  return tips;
}

