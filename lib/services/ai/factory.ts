import type { AIConfig } from '@/types/ai';
import type { AIModelAdapter } from './adapters/base';
import { GeminiAdapter } from './adapters/gemini';
import { OpenAICompatibleAdapter } from './adapters/openai-compatible';

export function createAIAdapter(config: AIConfig): AIModelAdapter {
  switch (config.provider) {
    case 'gemini':
      return new GeminiAdapter(config);
    case 'kimi':
    case 'deepseek':
    case 'minimax':
    case 'openai':
      return new OpenAICompatibleAdapter(config);
    default:
      throw new Error(`Unsupported AI provider: ${config.provider}`);
  }
}

export type { AIModelAdapter } from './adapters/base';
