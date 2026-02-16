import { NextRequest, NextResponse } from 'next/server';
import { aiProvider, AIProvider } from '@/app/lib/ai-provider';
import { buildEnhancedAssessmentPrompt } from '@/app/lib/enhanced-prompts';
import { assessChainComplexity } from '@/app/lib/rule-based-assessment';
import { AssessmentFormData } from '@/app/types/assessment';
import { BlockchainDataService } from '@/app/lib/blockchain-data';
import { promptTracker } from '@/app/lib/prompt-tracker';

// Force dynamic rendering to prevent build-time execution
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body: AssessmentFormData & { 
      aiProvider?: AIProvider; 
      aiModel?: string;
    } = await request.json();
    
    // Validate required fields
    if (!body.chainName || !body.chainType) {
      return NextResponse.json(
        { error: 'Chain name and type are required' },
        { status: 400 }
      );
    }

    // Get selected AI provider and model (or use defaults)
    const selectedProvider = body.aiProvider || aiProvider.getDefaultProvider();
    const selectedModel = body.aiModel || aiProvider.getDefaultModel(selectedProvider);

    // Generate assessment ID for tracking
    const assessmentId = `${body.chainName}-${selectedProvider}-${Date.now()}`;
    
    // Start prompt tracking
    promptTracker.startTracking(assessmentId);
    promptTracker.trackInputData(assessmentId, body);

    // Get initial rule-based assessment for context
    const chainInfo = await BlockchainDataService.getChainInfo(body.chainName);
    const initialAssessment = assessChainComplexity(
      body.chainName,
      chainInfo.tvl,
      chainInfo.chainRank,
      chainInfo.protocols,
      true
    );
    
    // Build enhanced prompt with historical context
    let userPrompt = buildEnhancedAssessmentPrompt(
      body.chainName,
      initialAssessment,
      {
        tvl: chainInfo.tvl,
        rank: chainInfo.chainRank,
        protocols: chainInfo.protocols
      }
    );

    // Include uploaded/pasted technical assessment questionnaire if provided
    if (body.rawQuestionnaireData?.trim()) {
      userPrompt += '\n\n## UPLOADED TECHNICAL ASSESSMENT QUESTIONNAIRE\n\n';
      userPrompt += body.rawQuestionnaireData.trim();
      userPrompt += '\n\nUse the above questionnaire answers to inform your assessment where relevant.';
    }

    const systemPrompt = `You are an expert blockchain integration specialist at Ledger with access to historical integration data. Provide detailed, actionable assessments that reference past integrations and lessons learned. 

CRITICAL RULES:
1. Only reference actual historical data provided in the prompt
2. Do not invent or assume integration details
3. If historical data is not available, clearly state that rather than guessing
4. Provide specific, actionable recommendations
5. Always include risk assessment and mitigation strategies
6. For device app or security-sensitive integrations: state firmware impact and that engineering sign-off is required before production

OUTPUT FORMAT:
Return your assessment as valid JSON with the following structure:
{
  "complexity": "LOW|MEDIUM|HIGH",
  "estimatedTimeframe": "X weeks",
  "technicalReasoning": "Detailed analysis...",
  "actionChecklist": ["Task 1", "Task 2", ...],
  "redFlags": ["Risk 1", "Risk 2", ...],
  "recommendations": ["Rec 1", "Rec 2", ...],
  "confidence": 85,
  "historicalComparison": "How this compares to similar past integrations",
  "riskFactors": ["Factor 1", "Factor 2", ...],
  "firmwareImpact": "none|low|medium|high",
  "requiresEngineeringSignOff": true|false
}`;

    // Track prompts
    promptTracker.trackSystemPrompt(assessmentId, systemPrompt);
    promptTracker.trackUserPrompt(assessmentId, userPrompt);
    
    // Track provider info
    promptTracker.trackApiCall(assessmentId, `/${selectedProvider}/chat`, 'POST', {
      provider: selectedProvider,
      model: selectedModel,
      timestamp: new Date().toISOString()
    });

    // Create streaming response
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Use the unified AI provider with streaming
          const streamGenerator = aiProvider.streamResponse(
            systemPrompt,
            userPrompt,
            selectedProvider,
            selectedModel
          );

          for await (const chunk of streamGenerator) {
            if (chunk.content) {
              // Track response chunk
              promptTracker.trackResponseChunk(assessmentId, chunk.content);
              controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ 
                content: chunk.content, 
                assessmentId,
                provider: selectedProvider,
                model: selectedModel
              })}\n\n`));
            }
            
            if (chunk.done) {
              // Send completion signal
              controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ 
                done: true, 
                assessmentId,
                provider: selectedProvider,
                model: selectedModel
              })}\n\n`));
            }
          }
          
          controller.close();
        } catch (error) {
          console.error(`${selectedProvider} API error:`, error);
          promptTracker.trackApiCall(assessmentId, `/${selectedProvider}/chat`, 'POST', {}, { error: String(error) });
          
          // Try fallback provider
          const fallbackProvider = aiProvider.getFallbackProvider();
          if (fallbackProvider !== selectedProvider && aiProvider.isProviderAvailable(fallbackProvider)) {
            console.log(`Trying fallback provider: ${fallbackProvider}`);
            try {
              const fallbackModel = aiProvider.getDefaultModel(fallbackProvider);
              const fallbackStream = aiProvider.streamResponse(
                systemPrompt,
                userPrompt,
                fallbackProvider,
                fallbackModel
              );

              // Notify about fallback
              controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ 
                fallback: true, 
                originalProvider: selectedProvider,
                newProvider: fallbackProvider,
                assessmentId
              })}\n\n`));

              for await (const chunk of fallbackStream) {
                if (chunk.content) {
                  promptTracker.trackResponseChunk(assessmentId, chunk.content);
                  controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ 
                    content: chunk.content, 
                    assessmentId,
                    provider: fallbackProvider,
                    model: fallbackModel
                  })}\n\n`));
                }
              }
              
              controller.close();
              return;
            } catch (fallbackError) {
              console.error('Fallback provider also failed:', fallbackError);
            }
          }
          
          controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ 
            error: 'Failed to generate assessment', 
            assessmentId,
            provider: selectedProvider
          })}\n\n`));
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'X-Assessment-Id': assessmentId,
        'X-AI-Provider': selectedProvider,
        'X-AI-Model': selectedModel,
      },
    });
  } catch (error) {
    console.error('Assessment API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET endpoint for provider info
export async function GET() {
  return NextResponse.json({
    availableProviders: aiProvider.getAvailableProviders(),
    defaultProvider: aiProvider.getDefaultProvider(),
    fallbackProvider: aiProvider.getFallbackProvider(),
    performanceStats: aiProvider.getPerformanceStats(),
  });
}
