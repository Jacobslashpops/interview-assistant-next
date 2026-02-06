import { db } from '../schema';
import type { InterviewScript, Question, CreateScriptInput } from '@/types';
import { generateId } from '@/lib/utils/id';

// 解析问题文本（每行一个问题）
function parseQuestions(questionsText: string): Omit<Question, 'id'>[] {
  return questionsText
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map((text, index) => ({
      text,
      isRequired: text.includes('【必问】') || text.includes('[必问]'),
      estimatedTime: 3, // 默认 3 分钟
      order: index,
      status: 'pending' as const,
    }));
}

export const scriptRepository = {
  async getAll(): Promise<InterviewScript[]> {
    const scripts = await db.scripts.toArray();
    // 按更新时间倒序
    return scripts.sort((a, b) => b.updatedAt - a.updatedAt);
  },

  async getById(id: string): Promise<InterviewScript | undefined> {
    return await db.scripts.get(id);
  },

  async create(input: CreateScriptInput): Promise<InterviewScript> {
    const now = Date.now();
    const parsedQuestions = parseQuestions(input.questionsText);
    const questions: Question[] = parsedQuestions.map(q => ({
      ...q,
      id: generateId(),
    }));

    const script: InterviewScript = {
      id: generateId(),
      title: input.title,
      objective: input.objective,
      respondentInfo: {
        name: input.respondentName,
        role: input.respondentRole,
        company: input.respondentCompany,
      },
      questions,
      totalEstimatedTime: questions.reduce((sum, q) => sum + q.estimatedTime, 0),
      createdAt: now,
      updatedAt: now,
    };

    await db.scripts.add(script);
    return script;
  },

  async update(id: string, updates: Partial<InterviewScript>): Promise<void> {
    const now = Date.now();
    await db.scripts.update(id, { ...updates, updatedAt: now });
  },

  async delete(id: string): Promise<void> {
    await db.scripts.delete(id);
  },

  async reorderQuestions(scriptId: string, newOrder: string[]): Promise<void> {
    const script = await db.scripts.get(scriptId);
    if (!script) return;

    const questionMap = new Map(script.questions.map(q => [q.id, q]));
    const reorderedQuestions = newOrder
      .map(id => questionMap.get(id))
      .filter((q): q is Question => q !== undefined)
      .map((q, index) => ({ ...q, order: index }));

    await db.scripts.update(scriptId, {
      questions: reorderedQuestions,
      updatedAt: Date.now(),
    });
  },

  async updateQuestion(scriptId: string, questionId: string, updates: Partial<Question>): Promise<void> {
    const script = await db.scripts.get(scriptId);
    if (!script) return;

    const questions = script.questions.map(q =>
      q.id === questionId ? { ...q, ...updates } : q
    );

    await db.scripts.update(scriptId, {
      questions,
      updatedAt: Date.now(),
    });
  },

  async addQuestion(scriptId: string, text: string): Promise<void> {
    const script = await db.scripts.get(scriptId);
    if (!script) return;

    const newQuestion: Question = {
      id: generateId(),
      text,
      isRequired: text.includes('【必问】') || text.includes('[必问]'),
      estimatedTime: 3,
      order: script.questions.length,
      status: 'pending',
    };

    const questions = [...script.questions, newQuestion];
    const totalEstimatedTime = questions.reduce((sum, q) => sum + q.estimatedTime, 0);

    await db.scripts.update(scriptId, {
      questions,
      totalEstimatedTime,
      updatedAt: Date.now(),
    });
  },

  async deleteQuestion(scriptId: string, questionId: string): Promise<void> {
    const script = await db.scripts.get(scriptId);
    if (!script) return;

    const questions = script.questions
      .filter(q => q.id !== questionId)
      .map((q, index) => ({ ...q, order: index }));

    const totalEstimatedTime = questions.reduce((sum, q) => sum + q.estimatedTime, 0);

    await db.scripts.update(scriptId, {
      questions,
      totalEstimatedTime,
      updatedAt: Date.now(),
    });
  },
};
