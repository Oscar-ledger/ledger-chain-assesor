/**
 * UNIFIED AI PROVIDER SERVICE
 * 
 * Supports both OpenAI (Azure) and Google Gemini with automatic fallback.
 * Provides a consistent interface for AI model interactions across the application.
 */

import OpenAI from 'openai';
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

export type AIProvider = 'openai' | 'gemini';
export type OpenAIModel = 'gpt-5' | 'gpt-5-mini' | 'gpt-4o' | 'gpt-4-turbo-preview' | 'gpt-4' | 'gpt-3.5-turbo';
export type GeminiModel = 'gemini-1.5-pro' | 'gemini-1.5-flash' | 'gemini-pro';

export interface AIResponse {
  content: string;
  model: string;
  provider: AIProvider;
  tokensUsed?: number;
  latencyMs?: number;
  error?: string;
}

export interface AIStreamChunk {
  content: string;
  model: string;
  provider: AIProvider;
  done: boolean;
}

export interface ModelInfo {
  name: string;
  description: string;
  cost: string;
  contextWindow: number;
  provider: AIProvider;
  speed: 'fast' | 'medium' | 'slow';
  accuracy: 'high' | 'medium' | 'low';
}

// Model catalog for comparison
export const MODEL_CATALOG: Record<string, ModelInfo> = {
  'gpt-5': {
    name: 'GPT-5',
    description: 'Azure OpenAI GPT-5 - Latest model, best accuracy',
    cost: '~$0.15-0.25 per assessment',
    contextWindow: 128000,
    provider: 'openai',
    speed: 'fast',
    accuracy: 'high'
  },
  'gpt-5-mini': {
    name: 'GPT-5 Mini',
    description: 'Azure OpenAI GPT-5 Mini - Faster, lower cost',
    cost: '~$0.05-0.10 per assessment',
    contextWindow: 128000,
    provider: 'openai',
    speed: 'fast',
    accuracy: 'high'
  },
  'gpt-4o': {
    name: 'GPT-4o',
    description: 'OpenAI GPT-4o - Great balance of speed and accuracy',
    cost: '~$0.10-0.20 per assessment',
    contextWindow: 128000,
    provider: 'openai',
    speed: 'fast',
    accuracy: 'high'
  },
  'gpt-4-turbo-preview': {
    name: 'GPT-4 Turbo',
    description: 'OpenAI GPT-4 Turbo - Production-ready',
    cost: '~$0.10-0.20 per assessment',
    contextWindow: 128000,
    provider: 'openai',
    speed: 'medium',
    accuracy: 'high'
  },
  'gemini-1.5-pro': {
    name: 'Gemini 1.5 Pro',
    description: 'Google Gemini 1.5 Pro - Large context, good accuracy',
    cost: '~$0.05-0.10 per assessment',
    contextWindow: 1000000,
    provider: 'gemini',
    speed: 'medium',
    accuracy: 'high'
  },
  'gemini-1.5-flash': {
    name: 'Gemini 1.5 Flash',
    description: 'Google Gemini 1.5 Flash - Fastest, lowest cost',
    cost: '~$0.02-0.05 per assessment',
    contextWindow: 1000000,
    provider: 'gemini',
    speed: 'fast',
    accuracy: 'medium'
  },
  'gemini-pro': {
    name: 'Gemini Pro',
    description: 'Google Gemini Pro - Balanced performance',
    cost: '~$0.03-0.08 per assessment',
    contextWindow: 32000,
    provider: 'gemini',
    speed: 'fast',
    accuracy: 'medium'
  }
};

class AIProviderService {
  private openaiClient: OpenAI | null = null;
  private geminiClient: GoogleGenerativeAI | null = null;
  private performanceLog: Array<{
    provider: AIProvider;
    model: string;
    latencyMs: number;
    success: boolean;
    timestamp: Date;
  }> = [];

  // Get or create OpenAI client
  private getOpenAI(): OpenAI {
    if (!this.openaiClient) {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        throw new Error('OPENAI_API_KEY environment variable is required');
      }

      const azureEndpoint = process.env.AZURE_OPENAI_ENDPOINT;
      const apiVersion = process.env.AZURE_OPENAI_API_VERSION || '2025-01-01-preview';

      if (azureEndpoint) {
        // Azure OpenAI configuration
        this.openaiClient = new OpenAI({
          apiKey,
          baseURL: `${azureEndpoint}/openai`,
          defaultQuery: { 'api-version': apiVersion },
        });
      } else {
        // Standard OpenAI configuration
        this.openaiClient = new OpenAI({ apiKey });
      }
    }
    return this.openaiClient;
  }

  // Get or create Gemini client
  private getGemini(): GoogleGenerativeAI {
    if (!this.geminiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('GEMINI_API_KEY environment variable is required');
      }
      this.geminiClient = new GoogleGenerativeAI(apiKey);
    }
    return this.geminiClient;
  }

  // Get the default provider from environment
  getDefaultProvider(): AIProvider {
    return (process.env.AI_PROVIDER as AIProvider) || 'openai';
  }

  // Get the fallback provider from environment
  getFallbackProvider(): AIProvider {
    return (process.env.AI_FALLBACK_PROVIDER as AIProvider) || 'gemini';
  }

  // Get the default model for a provider
  getDefaultModel(provider: AIProvider): string {
    if (provider === 'gemini') {
      return process.env.GEMINI_MODEL || 'gemini-1.5-pro';
    }
    return process.env.OPENAI_MODEL || 'gpt-5';
  }

  // Check if a provider is available (has API key configured)
  isProviderAvailable(provider: AIProvider): boolean {
    if (provider === 'gemini') {
      return !!process.env.GEMINI_API_KEY;
    }
    return !!process.env.OPENAI_API_KEY;
  }

  // Get available providers
  getAvailableProviders(): AIProvider[] {
    const providers: AIProvider[] = [];
    if (this.isProviderAvailable('openai')) providers.push('openai');
    if (this.isProviderAvailable('gemini')) providers.push('gemini');
    return providers;
  }

  // Generate response using OpenAI
  private async generateOpenAIResponse(
    systemPrompt: string,
    userPrompt: string,
    model?: string
  ): Promise<AIResponse> {
    const startTime = Date.now();
    const modelName = model || this.getDefaultModel('openai');
    
    try {
      const openai = this.getOpenAI();
      
      const completion = await openai.chat.completions.create({
        model: modelName,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 2000,
      });

      const latencyMs = Date.now() - startTime;
      this.logPerformance('openai', modelName, latencyMs, true);

      return {
        content: completion.choices[0]?.message?.content || '',
        model: modelName,
        provider: 'openai',
        tokensUsed: completion.usage?.total_tokens,
        latencyMs,
      };
    } catch (error) {
      const latencyMs = Date.now() - startTime;
      this.logPerformance('openai', modelName, latencyMs, false);
      throw error;
    }
  }

  // Generate response using Gemini
  private async generateGeminiResponse(
    systemPrompt: string,
    userPrompt: string,
    model?: string
  ): Promise<AIResponse> {
    const startTime = Date.now();
    const modelName = model || this.getDefaultModel('gemini');
    
    try {
      const gemini = this.getGemini();
      const genModel = gemini.getGenerativeModel({ model: modelName });

      // Gemini combines system and user prompts
      const combinedPrompt = `${systemPrompt}\n\n---\n\n${userPrompt}`;
      
      const result = await genModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: combinedPrompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 2000,
        },
      });

      const response = result.response;
      const latencyMs = Date.now() - startTime;
      this.logPerformance('gemini', modelName, latencyMs, true);

      return {
        content: response.text(),
        model: modelName,
        provider: 'gemini',
        latencyMs,
      };
    } catch (error) {
      const latencyMs = Date.now() - startTime;
      this.logPerformance('gemini', modelName, latencyMs, false);
      throw error;
    }
  }

  // Main generate response method
  async generateResponse(
    systemPrompt: string,
    userPrompt: string,
    provider?: AIProvider,
    model?: string
  ): Promise<AIResponse> {
    const selectedProvider = provider || this.getDefaultProvider();
    
    if (!this.isProviderAvailable(selectedProvider)) {
      throw new Error(`Provider ${selectedProvider} is not configured. Please set the API key.`);
    }

    if (selectedProvider === 'gemini') {
      return this.generateGeminiResponse(systemPrompt, userPrompt, model);
    } else {
      return this.generateOpenAIResponse(systemPrompt, userPrompt, model);
    }
  }

  // Generate response with automatic fallback
  async generateWithFallback(
    systemPrompt: string,
    userPrompt: string,
    primaryProvider?: AIProvider,
    primaryModel?: string
  ): Promise<AIResponse> {
    const primary = primaryProvider || this.getDefaultProvider();
    const fallback = this.getFallbackProvider();
    
    // Try primary provider
    if (this.isProviderAvailable(primary)) {
      try {
        return await this.generateResponse(systemPrompt, userPrompt, primary, primaryModel);
      } catch (error) {
        console.warn(`Primary provider (${primary}) failed, trying fallback (${fallback}):`, error);
      }
    }

    // Try fallback provider
    if (this.isProviderAvailable(fallback) && fallback !== primary) {
      try {
        const response = await this.generateResponse(systemPrompt, userPrompt, fallback);
        return {
          ...response,
          error: `Fallback used: Primary provider (${primary}) was unavailable`,
        };
      } catch (error) {
        console.error(`Fallback provider (${fallback}) also failed:`, error);
        throw new Error(`Both primary (${primary}) and fallback (${fallback}) providers failed`);
      }
    }

    throw new Error('No AI providers are available. Please configure at least one API key.');
  }

  // Stream response using OpenAI
  async *streamOpenAIResponse(
    systemPrompt: string,
    userPrompt: string,
    model?: string
  ): AsyncGenerator<AIStreamChunk> {
    const modelName = model || this.getDefaultModel('openai');
    const openai = this.getOpenAI();

    const stream = await openai.chat.completions.create({
      model: modelName,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.3,
      max_tokens: 2000,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      yield {
        content,
        model: modelName,
        provider: 'openai',
        done: chunk.choices[0]?.finish_reason === 'stop',
      };
    }
  }

  // Stream response using Gemini
  async *streamGeminiResponse(
    systemPrompt: string,
    userPrompt: string,
    model?: string
  ): AsyncGenerator<AIStreamChunk> {
    const modelName = model || this.getDefaultModel('gemini');
    const gemini = this.getGemini();
    const genModel = gemini.getGenerativeModel({ model: modelName });

    const combinedPrompt = `${systemPrompt}\n\n---\n\n${userPrompt}`;
    
    const result = await genModel.generateContentStream({
      contents: [{ role: 'user', parts: [{ text: combinedPrompt }] }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 2000,
      },
    });

    for await (const chunk of result.stream) {
      const content = chunk.text();
      yield {
        content,
        model: modelName,
        provider: 'gemini',
        done: false,
      };
    }
    
    // Final chunk
    yield {
      content: '',
      model: modelName,
      provider: 'gemini',
      done: true,
    };
  }

  // Stream response with provider selection
  async *streamResponse(
    systemPrompt: string,
    userPrompt: string,
    provider?: AIProvider,
    model?: string
  ): AsyncGenerator<AIStreamChunk> {
    const selectedProvider = provider || this.getDefaultProvider();
    
    if (!this.isProviderAvailable(selectedProvider)) {
      throw new Error(`Provider ${selectedProvider} is not configured.`);
    }

    if (selectedProvider === 'gemini') {
      yield* this.streamGeminiResponse(systemPrompt, userPrompt, model);
    } else {
      yield* this.streamOpenAIResponse(systemPrompt, userPrompt, model);
    }
  }

  // Log performance metrics
  private logPerformance(provider: AIProvider, model: string, latencyMs: number, success: boolean) {
    this.performanceLog.push({
      provider,
      model,
      latencyMs,
      success,
      timestamp: new Date(),
    });

    // Keep only last 100 entries
    if (this.performanceLog.length > 100) {
      this.performanceLog = this.performanceLog.slice(-100);
    }
  }

  // Get performance statistics
  getPerformanceStats(): {
    openai: { avgLatency: number; successRate: number; count: number };
    gemini: { avgLatency: number; successRate: number; count: number };
  } {
    const calculate = (provider: AIProvider) => {
      const entries = this.performanceLog.filter(e => e.provider === provider);
      if (entries.length === 0) {
        return { avgLatency: 0, successRate: 0, count: 0 };
      }
      
      const successEntries = entries.filter(e => e.success);
      const avgLatency = successEntries.length > 0
        ? successEntries.reduce((sum, e) => sum + e.latencyMs, 0) / successEntries.length
        : 0;
      const successRate = (successEntries.length / entries.length) * 100;
      
      return { avgLatency: Math.round(avgLatency), successRate: Math.round(successRate), count: entries.length };
    };

    return {
      openai: calculate('openai'),
      gemini: calculate('gemini'),
    };
  }

  // Compare models by running both
  async compareModels(
    systemPrompt: string,
    userPrompt: string
  ): Promise<{ openai?: AIResponse; gemini?: AIResponse }> {
    const results: { openai?: AIResponse; gemini?: AIResponse } = {};

    // Run both in parallel if available
    const promises: Promise<void>[] = [];

    if (this.isProviderAvailable('openai')) {
      promises.push(
        this.generateResponse(systemPrompt, userPrompt, 'openai')
          .then(r => { results.openai = r; })
          .catch(e => { results.openai = { content: '', model: '', provider: 'openai', error: String(e) }; })
      );
    }

    if (this.isProviderAvailable('gemini')) {
      promises.push(
        this.generateResponse(systemPrompt, userPrompt, 'gemini')
          .then(r => { results.gemini = r; })
          .catch(e => { results.gemini = { content: '', model: '', provider: 'gemini', error: String(e) }; })
      );
    }

    await Promise.all(promises);
    return results;
  }
}

// Export singleton instance
export const aiProvider = new AIProviderService();

// Export class for testing
export { AIProviderService };

