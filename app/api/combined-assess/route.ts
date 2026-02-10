import { NextRequest, NextResponse } from 'next/server';
import { assessChainComplexity, RuleBasedAssessment } from '@/app/lib/rule-based-assessment';
import { BlockchainDataService } from '@/app/lib/blockchain-data';
import { aiProvider, AIProvider } from '@/app/lib/ai-provider';
import { searchChainInfo, formatWebDataForPrompt, ChainWebData } from '@/app/lib/web-search';

// Force dynamic rendering
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export interface CombinedAssessmentResult {
  // Stage 1: Rule-based (instant)
  ruleBasedAssessment: RuleBasedAssessment;
  
  // Stage 2: Web search enrichment
  webSearchData?: ChainWebData;
  
  // Stage 3: AI analysis (optional)
  aiAnalysis?: {
    provider: string;
    model: string;
    response: string;
    confidence: number;
  };
  
  // Combined recommendation
  finalRecommendation: {
    complexity: 'LOW' | 'MEDIUM' | 'HIGH';
    confidence: number;
    estimatedWeeks: number;
    estimatedCost: string;
    priority: string;
    sources: string[];
  };
  
  // Metadata
  assessmentId: string;
  timestamp: string;
  stages: {
    ruleBased: boolean;
    webSearch: boolean;
    aiAnalysis: boolean;
  };
}

/**
 * POST /api/combined-assess
 * 
 * Combined assessment flow:
 * 1. Rule-based assessment (always, instant)
 * 2. Web search for new chains (optional)
 * 3. AI analysis (optional)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      chainName, 
      includeWebSearch = true, 
      includeAI = false,
      aiProvider: selectedProvider,
      aiModel: selectedModel 
    } = body;

    if (!chainName || chainName.trim().length === 0) {
      return NextResponse.json(
        { error: 'Chain name is required' },
        { status: 400 }
      );
    }

    const assessmentId = `combined-${chainName}-${Date.now()}`;
    const timestamp = new Date().toISOString();
    const sources: string[] = [];

    console.log(`[Combined Assessment] Starting for: ${chainName}`);
    console.log(`  - Web Search: ${includeWebSearch}`);
    console.log(`  - AI Analysis: ${includeAI}`);

    // ========================================
    // STAGE 1: Rule-Based Assessment (Always)
    // ========================================
    const chainInfo = await BlockchainDataService.getChainInfo(chainName);
    const ruleBasedAssessment = assessChainComplexity(
      chainName,
      chainInfo.tvl,
      chainInfo.chainRank,
      chainInfo.protocols,
      true
    );
    sources.push('Rule-based patterns');

    // Check if chain is already supported
    const isAlreadySupported = ruleBasedAssessment.recommendedPriority === 'DONE';
    const isInPipeline = ruleBasedAssessment.matchedRules[0]?.includes('Pipeline');

    console.log(`[Combined Assessment] Rule-based: ${ruleBasedAssessment.complexity} (${ruleBasedAssessment.confidence}% confidence)`);

    // ========================================
    // STAGE 2: Web Search (For new chains)
    // ========================================
    let webSearchData: ChainWebData | undefined;
    
    if (includeWebSearch && !isAlreadySupported && !isInPipeline) {
      try {
        console.log(`[Combined Assessment] Running web search...`);
        webSearchData = await searchChainInfo(chainName);
        sources.push('Web search');
        console.log(`[Combined Assessment] Web search complete: ${webSearchData.summary.substring(0, 100)}...`);
      } catch (error) {
        console.error('[Combined Assessment] Web search failed:', error);
      }
    }

    // ========================================
    // STAGE 3: AI Analysis (Optional)
    // ========================================
    let aiAnalysis: CombinedAssessmentResult['aiAnalysis'] | undefined;
    
    if (includeAI && !isAlreadySupported) {
      try {
        console.log(`[Combined Assessment] Running AI analysis...`);
        
        const provider = selectedProvider || aiProvider.getDefaultProvider();
        const model = selectedModel || aiProvider.getDefaultModel(provider);
        
        // Build AI prompt with all context
        const systemPrompt = `You are a blockchain integration specialist at Ledger. Analyze this chain for potential integration.

CONTEXT:
- Rule-based assessment has already been done
- Web search data may be provided
- Provide ADDITIONAL insights not covered by rule-based assessment

OUTPUT FORMAT (JSON):
{
  "additionalInsights": ["insight1", "insight2"],
  "technicalRisks": ["risk1", "risk2"],
  "integrationTips": ["tip1", "tip2"],
  "confidenceAdjustment": 0, // -20 to +20 adjustment to rule-based confidence
  "summary": "Brief summary of AI analysis"
}`;

        const userPrompt = `
## Chain: ${chainName}

## Rule-Based Assessment
- Complexity: ${ruleBasedAssessment.complexity}
- Estimated Weeks: ${ruleBasedAssessment.estimatedWeeks}
- Chain Type: ${ruleBasedAssessment.chainType}
- Confidence: ${ruleBasedAssessment.confidence}%

## Key Factors
${ruleBasedAssessment.keyTechnicalFactors.join('\n')}

## Reasoning
${ruleBasedAssessment.whyThisComplexity.join('\n')}

${webSearchData ? `## Web Search Data\n${formatWebDataForPrompt(webSearchData)}` : ''}

Provide additional analysis and insights.`;

        const response = await aiProvider.generateResponse(
          systemPrompt,
          userPrompt,
          provider,
          model
        );

        aiAnalysis = {
          provider,
          model,
          response: response.content,
          confidence: 80,
        };
        sources.push(`AI (${provider}/${model})`);
        console.log(`[Combined Assessment] AI analysis complete`);
      } catch (error) {
        console.error('[Combined Assessment] AI analysis failed:', error);
      }
    }

    // ========================================
    // COMBINE RESULTS
    // ========================================
    let finalComplexity = ruleBasedAssessment.complexity;
    let finalConfidence = ruleBasedAssessment.confidence;
    let finalWeeks = ruleBasedAssessment.estimatedWeeks;

    // Adjust based on web search findings
    if (webSearchData) {
      // If we found it's EVM compatible but rule-based didn't catch it
      if (webSearchData.vmType === 'EVM' && ruleBasedAssessment.complexity !== 'LOW') {
        finalComplexity = 'LOW';
        finalWeeks = Math.min(finalWeeks, 4);
        finalConfidence = Math.max(finalConfidence, 85);
      }
      // If mainnet isn't live yet, add caution
      if (webSearchData.mainnetStatus === 'testnet' || webSearchData.mainnetStatus === 'upcoming') {
        finalConfidence = Math.min(finalConfidence, 70);
      }
    }

    // Adjust based on AI analysis
    if (aiAnalysis) {
      try {
        const aiResult = JSON.parse(aiAnalysis.response);
        if (aiResult.confidenceAdjustment) {
          finalConfidence = Math.max(0, Math.min(100, finalConfidence + aiResult.confidenceAdjustment));
        }
      } catch {
        // AI didn't return valid JSON, that's okay
      }
    }

    const result: CombinedAssessmentResult = {
      ruleBasedAssessment,
      webSearchData,
      aiAnalysis,
      finalRecommendation: {
        complexity: finalComplexity,
        confidence: finalConfidence,
        estimatedWeeks: finalWeeks,
        estimatedCost: ruleBasedAssessment.estimatedCost,
        priority: ruleBasedAssessment.recommendedPriority,
        sources,
      },
      assessmentId,
      timestamp,
      stages: {
        ruleBased: true,
        webSearch: !!webSearchData,
        aiAnalysis: !!aiAnalysis,
      },
    };

    console.log(`[Combined Assessment] Complete: ${finalComplexity} (${finalConfidence}% confidence)`);

    return NextResponse.json(result);
  } catch (error) {
    console.error('[Combined Assessment] Error:', error);
    return NextResponse.json(
      { error: 'Assessment failed: ' + (error instanceof Error ? error.message : 'Unknown error') },
      { status: 500 }
    );
  }
}

/**
 * GET /api/combined-assess
 * 
 * Returns available options and configuration
 */
export async function GET() {
  return NextResponse.json({
    description: 'Combined assessment API with rule-based + web search + AI',
    stages: {
      ruleBased: {
        description: 'Instant deterministic assessment',
        always: true,
      },
      webSearch: {
        description: 'Real-time web search for chain information',
        default: true,
        optional: true,
      },
      aiAnalysis: {
        description: 'AI-powered deep analysis',
        default: false,
        optional: true,
        availableProviders: aiProvider.getAvailableProviders(),
      },
    },
    usage: {
      method: 'POST',
      body: {
        chainName: 'string (required)',
        includeWebSearch: 'boolean (default: true)',
        includeAI: 'boolean (default: false)',
        aiProvider: 'openai | gemini (optional)',
        aiModel: 'string (optional)',
      },
    },
  });
}

