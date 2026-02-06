import axios from 'axios';
import type { AIModelAdapter } from './base';
import type { AIConfig, DialogAnalysis, AnalysisContext, SuggestionResult } from '@/types/ai';

export class OpenAICompatibleAdapter implements AIModelAdapter {
  private config: AIConfig;

  constructor(config: AIConfig) {
    this.config = config;
  }

  async analyze(context: AnalysisContext): Promise<DialogAnalysis> {
    const prompt = this.buildPrompt(context);

    try {
      const response = await axios.post(
        `${this.config.baseUrl}/chat/completions`,
        {
          model: this.config.model,
          messages: [
            { role: 'system', content: '你是一个专业的访谈分析师。' },
            { role: 'user', content: prompt },
          ],
          temperature: this.config.temperature,
          max_tokens: this.config.maxTokens,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.config.apiKey}`,
          },
        }
      );

      const content = response.data.choices[0]?.message?.content || '';
      return this.parseResponse(content);
    } catch (error) {
      console.error('OpenAI-compatible API error:', error);
      return this.getDefaultResponse();
    }
  }

  async generateSuggestion(
    context: AnalysisContext,
    type: 'follow_up' | 'transition' | 'clarification'
  ): Promise<SuggestionResult> {
    const typePrompts = {
      follow_up: '基于受访者的回答，生成一个追问问题',
      transition: '生成一个过渡到下一个问题的语句',
      clarification: '生成一个澄清问题',
    };

    const prompt = `${typePrompts[type]}\n\n${context.recentTranscripts}`;

    try {
      const response = await axios.post(
        `${this.config.baseUrl}/chat/completions`,
        {
          model: this.config.model,
          messages: [
            { role: 'user', content: prompt },
          ],
          temperature: this.config.temperature,
          max_tokens: 500,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.config.apiKey}`,
          },
        }
      );

      const content = response.data.choices[0]?.message?.content || '';

      return {
        type,
        content: content.trim(),
        reasoning: 'AI 生成的建议',
      };
    } catch (error) {
      throw new Error('Failed to generate suggestion');
    }
  }

  async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await axios.post(
        `${this.config.baseUrl}/chat/completions`,
        {
          model: this.config.model,
          messages: [{ role: 'user', content: 'Hello' }],
          max_tokens: 10,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.config.apiKey}`,
          },
        }
      );
      return { success: response.status === 200 };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private buildPrompt(context: AnalysisContext): string {
    const questionsText = context.script.questions
      .map((q, i) => `${i + 1}. [${q.id}] ${q.text}${q.isRequired ? ' (必问)' : ''}`)
      .join('\n');

    return `你是一个专业的访谈分析师。请分析以下对话内容：

【访谈脚本】
${questionsText}

【当前对话上下文】
${context.recentTranscripts}

【当前正在讨论的问题】
${context.currentQuestionId ? context.script.questions.find(q => q.id === context.currentQuestionId)?.text : '无'}

请分析：
1. 受访者刚才的回答是否完整回答了当前问题？
2. 如果不是，是否需要追问？追问什么问题？
3. 提取回答中的关键信息点
4. 基于剩余问题，建议下一个应该问什么？

请以 JSON 格式返回：
{
  "matchedQuestionId": "匹配到的问题ID或null",
  "matchConfidence": 0.85,
  "keyPoints": ["关键点1", "关键点2"],
  "sentiment": "positive",
  "completeness": 0.7,
  "followUpNeeded": true,
  "followUpQuestions": ["追问问题1", "追问问题2"],
  "nextQuestionId": "建议的下一个问题ID或null",
  "reasoning": "分析理由..."
}`;
  }

  private parseResponse(response: string): DialogAnalysis {
    try {
      // 尝试提取 JSON
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          matchedQuestionId: parsed.matchedQuestionId,
          matchConfidence: parsed.matchConfidence || 0,
          keyPoints: parsed.keyPoints || [],
          sentiment: parsed.sentiment || 'neutral',
          completeness: parsed.completeness || 0,
          followUpNeeded: parsed.followUpNeeded || false,
          followUpQuestions: parsed.followUpQuestions || [],
          nextQuestionId: parsed.nextQuestionId,
          reasoning: parsed.reasoning || '',
        };
      }
    } catch (error) {
      console.error('Failed to parse AI response:', error);
    }

    return this.getDefaultResponse();
  }

  private getDefaultResponse(): DialogAnalysis {
    return {
      matchConfidence: 0,
      keyPoints: [],
      sentiment: 'neutral',
      completeness: 0,
      followUpNeeded: false,
      followUpQuestions: [],
      reasoning: '无法解析 AI 响应',
    };
  }
}
