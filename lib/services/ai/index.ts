import { createAIAdapter } from './factory';
import type { AIModelAdapter } from './factory';
import type {
  AIConfig,
  DialogAnalysis,
  AnalysisContext,
  SuggestionResult
} from '@/types/ai';
import debounce from 'lodash.debounce';

class AIService {
  private adapter: AIModelAdapter | null = null;
  private analysisCallbacks: ((analysis: DialogAnalysis) => void)[] = [];
  private debouncedAnalyze: ReturnType<typeof debounce>;

  constructor() {
    // 默认 5 秒防抖
    this.debouncedAnalyze = debounce(
      this.performAnalysis.bind(this),
      5000,
      { leading: false, trailing: true }
    );
  }

  // 设置当前使用的配置
  setConfig(config: AIConfig) {
    this.adapter = createAIAdapter(config);
  }

  // 清除配置
  clearConfig() {
    this.adapter = null;
  }

  // 检查是否已配置
  isConfigured(): boolean {
    return this.adapter !== null;
  }

  // 测试连接
  async testConnection(config: AIConfig): Promise<{ success: boolean; error?: string }> {
    try {
      const testAdapter = createAIAdapter(config);
      return await testAdapter.testConnection();
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // 触发分析（带防抖）
  requestAnalysis(context: AnalysisContext) {
    if (!this.adapter) {
      console.warn('AI not configured');
      return;
    }
    this.debouncedAnalyze(context);
  }

  // 立即分析（用于手动触发）
  async analyzeNow(context: AnalysisContext): Promise<DialogAnalysis | null> {
    if (!this.adapter) {
      return null;
    }
    return this.performAnalysis(context);
  }

  // 注册分析结果回调
  onAnalysis(callback: (analysis: DialogAnalysis) => void) {
    this.analysisCallbacks.push(callback);
    return () => {
      const index = this.analysisCallbacks.indexOf(callback);
      if (index > -1) {
        this.analysisCallbacks.splice(index, 1);
      }
    };
  }

  // 生成建议
  async generateSuggestion(
    context: AnalysisContext,
    type: 'follow_up' | 'transition' | 'clarification'
  ): Promise<SuggestionResult | null> {
    if (!this.adapter) {
      return null;
    }
    return this.adapter.generateSuggestion(context, type);
  }

  // 执行实际分析
  private async performAnalysis(context: AnalysisContext): Promise<DialogAnalysis | null> {
    if (!this.adapter) {
      return null;
    }

    try {
      const analysis = await this.adapter.analyze(context);

      // 通知所有回调
      this.analysisCallbacks.forEach(callback => {
        try {
          callback(analysis);
        } catch (e) {
          console.error('Analysis callback error:', e);
        }
      });

      return analysis;
    } catch (error) {
      console.error('AI analysis error:', error);
      return null;
    }
  }

  // 更新防抖间隔
  setDebounceInterval(intervalMs: number) {
    this.debouncedAnalyze = debounce(
      this.performAnalysis.bind(this),
      intervalMs,
      { leading: false, trailing: true }
    );
  }
}

// 导出单例
export const aiService = new AIService();

// 导出类型
export type { AIModelAdapter, DialogAnalysis, AnalysisContext, SuggestionResult };
