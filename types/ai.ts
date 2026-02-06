// AI 分析相关类型定义

export type AIProvider = 'gemini' | 'kimi' | 'deepseek' | 'minimax' | 'openai';

export interface AIConfig {
  id: string;
  provider: AIProvider;
  name: string;
  apiKey: string;
  baseUrl?: string;
  model: string;
  temperature: number;
  maxTokens: number;
  isDefault: boolean;
  enabled: boolean;
}

export interface AIProviderInfo {
  id: AIProvider;
  name: string;
  description: string;
  icon: string;
  models: string[];
  defaultBaseUrl?: string;
  requiresBaseUrl: boolean;
}

export const AI_PROVIDERS: AIProviderInfo[] = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    description: 'Google 的 Gemini 模型，免费额度高，速度快',
    icon: '🔵',
    models: ['gemini-2.0-flash-exp', 'gemini-1.5-flash', 'gemini-1.5-pro'],
    requiresBaseUrl: false,
  },
  {
    id: 'kimi',
    name: 'Moonshot Kimi',
    description: '月之暗面的 Kimi，中文理解优秀，支持长上下文',
    icon: '🌙',
    models: ['moonshot-v1-8k', 'moonshot-v1-32k', 'moonshot-v1-128k'],
    defaultBaseUrl: 'https://api.moonshot.cn/v1',
    requiresBaseUrl: true,
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    description: '深度求索，性价比高，中文场景优化',
    icon: '🐋',
    models: ['deepseek-chat', 'deepseek-coder'],
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    requiresBaseUrl: true,
  },
  {
    id: 'minimax',
    name: 'MiniMax',
    description: 'MiniMax 中文大模型，国内服务稳定',
    icon: '🟢',
    models: ['abab6.5s-chat', 'abab6-chat'],
    defaultBaseUrl: 'https://api.minimax.chat/v1',
    requiresBaseUrl: true,
  },
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'OpenAI GPT 模型（需要代理）',
    icon: '⚪',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-3.5-turbo'],
    defaultBaseUrl: 'https://api.openai.com/v1',
    requiresBaseUrl: true,
  },
];

// AI 分析结果
export interface DialogAnalysis {
  matchedQuestionId?: string;
  matchConfidence: number;
  keyPoints: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
  completeness: number;
  followUpNeeded: boolean;
  followUpQuestions: string[];
  nextQuestionId?: string;
  reasoning: string;
}

// 问题匹配结果
export interface QuestionMatchResult {
  questionId: string;
  confidence: number;
  reasoning: string;
}

// 提示生成结果
export interface SuggestionResult {
  type: 'follow_up' | 'transition' | 'clarification' | 'summary';
  content: string;
  reasoning: string;
}

// AI 分析请求上下文
export interface AnalysisContext {
  script: {
    title: string;
    objective: string;
    questions: {
      id: string;
      text: string;
      isRequired: boolean;
    }[];
  };
  session: {
    transcripts: {
      text: string;
      speaker: 'interviewer' | 'respondent';
      timestamp: number;
    }[];
    questionProgress: Record<string, {
      status: string;
      askedAt?: number;
      answeredAt?: number;
    }>;
  };
  currentQuestionId?: string;
  recentTranscripts: string;
}

// AI 配置存储
export interface AISettings {
  enabled: boolean;
  configs: AIConfig[];
  defaultConfigId?: string;
  analysisInterval: number; // 秒
  autoMatchThreshold: number; // 0-1
  promptTemplate: string;
}

export const DEFAULT_ANALYSIS_PROMPT = `你是一个专业的访谈分析师。请分析以下对话内容：

【访谈脚本】
{{questions}}

【当前对话上下文】
{{recentTranscripts}}

【当前正在讨论的问题】
{{currentQuestion}}

请分析：
1. 受访者刚才的回答是否完整回答了当前问题？
2. 如果不是，是否需要追问？追问什么问题？
3. 提取回答中的关键信息点
4. 基于剩余问题，建议下一个应该问什么？

请以 JSON 格式返回：
{
  "matchedQuestionId": "匹配到的问题ID",
  "matchConfidence": 0.85,
  "keyPoints": ["关键点1", "关键点2"],
  "completeness": 0.7,
  "followUpNeeded": true,
  "followUpQuestions": ["追问问题1", "追问问题2"],
  "nextQuestionId": "建议的下一个问题ID",
  "reasoning": "分析理由..."
}`;

export const DEFAULT_AI_SETTINGS: AISettings = {
  enabled: false,
  configs: [],
  analysisInterval: 5,
  autoMatchThreshold: 0.7,
  promptTemplate: DEFAULT_ANALYSIS_PROMPT,
};
