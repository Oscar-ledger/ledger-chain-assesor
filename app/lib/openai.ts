import OpenAI from 'openai';

// Model selection: Azure OpenAI GPT-5 models available
// Default to gpt-5, can use gpt-5-mini for faster/cheaper assessments
export const ASSESSMENT_MODEL = process.env.OPENAI_MODEL || 'gpt-5';
// Options: 'gpt-5' (default, Azure OpenAI), 'gpt-5-mini' (Azure OpenAI), 'gpt-4o', 'gpt-4-turbo-preview', 'gpt-4', 'gpt-3.5-turbo'

// Lazy initialization to prevent build-time errors
let openaiInstance: OpenAI | null = null;

export const openai = (): OpenAI => {
  if (!openaiInstance) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is required');
    }
    
    // Check if using Azure OpenAI
    const azureEndpoint = process.env.AZURE_OPENAI_ENDPOINT;
    const apiVersion = process.env.AZURE_OPENAI_API_VERSION || '2025-01-01-preview';
    
    if (azureEndpoint) {
      // Azure OpenAI configuration
      // baseURL should be the base endpoint, deployment name is passed as model parameter
      openaiInstance = new OpenAI({
        apiKey,
        baseURL: `${azureEndpoint}/openai`,
        defaultQuery: { 'api-version': apiVersion },
      });
    } else {
      // Standard OpenAI configuration
      openaiInstance = new OpenAI({
        apiKey,
      });
    }
  }
  return openaiInstance;
};

export const MAX_TOKENS = 2000;
export const TEMPERATURE = 0.3;

// Model comparison (for testing)
export const AVAILABLE_MODELS = {
  'gpt-5': {
    name: 'GPT-5',
    description: 'Azure OpenAI GPT-5 - Latest model, best accuracy',
    cost: 'TBD (testing)',
    contextWindow: 128000,
    provider: 'Azure OpenAI'
  },
  'gpt-5-mini': {
    name: 'GPT-5 Mini',
    description: 'Azure OpenAI GPT-5 Mini - Faster, lower cost',
    cost: 'TBD (testing)',
    contextWindow: 128000,
    provider: 'Azure OpenAI'
  },
  'gpt-4o': {
    name: 'GPT-4o',
    description: 'Latest model, best accuracy',
    cost: 'TBD (testing)',
    contextWindow: 128000,
    provider: 'OpenAI'
  },
  'gpt-4-turbo-preview': {
    name: 'GPT-4 Turbo',
    description: 'Current production model',
    cost: '~$0.10-0.20 per assessment',
    contextWindow: 128000,
    provider: 'OpenAI'
  },
  'gpt-4': {
    name: 'GPT-4',
    description: 'Previous generation',
    cost: '~$0.15-0.30 per assessment',
    contextWindow: 8192,
    provider: 'OpenAI'
  },
  'gpt-3.5-turbo': {
    name: 'GPT-3.5 Turbo',
    description: 'Fast, lower cost',
    cost: '~$0.01-0.02 per assessment',
    contextWindow: 16384,
    provider: 'OpenAI'
  }
};
