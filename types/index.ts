// 问题状态
export type QuestionStatus = 'pending' | 'asked' | 'answered' | 'partial' | 'skipped';

// 说话人类型
export type Speaker = 'interviewer' | 'respondent';

// 会话状态
export type SessionStatus = 'preparing' | 'in_progress' | 'paused' | 'completed';

// 单个问题
export interface Question {
  id: string;
  text: string;
  category?: string;
  isRequired: boolean;
  estimatedTime: number; // 预计回答时间（分钟）
  order: number;
  status: QuestionStatus;
  notes?: string;
}

// 访谈脚本
export interface InterviewScript {
  id: string;
  title: string;
  objective: string;
  respondentInfo: {
    name: string;
    role?: string;
    company?: string;
  };
  questions: Question[];
  totalEstimatedTime: number;
  createdAt: number;
  updatedAt: number;
}

// 转录片段
export interface TranscriptSegment {
  id: string;
  text: string;
  speaker: Speaker;
  timestamp: number;
  duration?: number;
  confidence: number;
  isFinal: boolean;
}

// 问题进度
export interface QuestionProgress {
  questionId: string;
  status: QuestionStatus;
  askedAt?: number;
  answeredAt?: number;
  relatedTranscriptIds: string[];
  interviewerNotes?: string;
}

// 访谈会话
export interface InterviewSession {
  id: string;
  scriptId: string;
  startTime: number;
  endTime?: number;
  status: SessionStatus;
  currentQuestionId?: string;
  transcripts: TranscriptSegment[];
  questionProgress: Record<string, QuestionProgress>;
}

// 创建脚本的输入
export interface CreateScriptInput {
  title: string;
  objective: string;
  respondentName: string;
  respondentRole?: string;
  respondentCompany?: string;
  questionsText: string; // 每行一个问题的文本
}

// 导出格式
export type ExportFormat = 'json' | 'markdown' | 'txt';

// 语音识别错误
export interface SpeechRecognitionError {
  code: string;
  message: string;
}
