import type { AIConfig, DialogAnalysis, AnalysisContext, SuggestionResult } from '@/types/ai';

export interface AIModelAdapter {
  analyze(context: AnalysisContext): Promise<DialogAnalysis>;
  generateSuggestion(context: AnalysisContext, type: 'follow_up' | 'transition' | 'clarification'): Promise<SuggestionResult>;
  testConnection(): Promise<{ success: boolean; error?: string }>;
}

export function createBaseAdapter(config: AIConfig): AIModelAdapter {
  return {
    async analyze(context: AnalysisContext): Promise<DialogAnalysis> {
      throw new Error('Method not implemented');
    },
    async generateSuggestion(): Promise<SuggestionResult> {
      throw new Error('Method not implemented');
    },
    async testConnection(): Promise<{ success: boolean; error?: string }> {
      throw new Error('Method not implemented');
    },
  };
}
