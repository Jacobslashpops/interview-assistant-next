import { db } from '../schema';
import type { InterviewSession, InterviewScript, QuestionProgress, TranscriptSegment, QuestionStatus, Speaker } from '@/types';
import { generateId } from '@/lib/utils/id';

export const sessionRepository = {
  async getAll(): Promise<InterviewSession[]> {
    return await db.sessions.toArray();
  },

  async getById(id: string): Promise<InterviewSession | undefined> {
    return await db.sessions.get(id);
  },

  async getByScriptId(scriptId: string): Promise<InterviewSession[]> {
    return await db.sessions.where('scriptId').equals(scriptId).toArray();
  },

  async create(script: InterviewScript): Promise<InterviewSession> {
    const now = Date.now();
    const questionProgress: Record<string, QuestionProgress> = {};

    script.questions.forEach(q => {
      questionProgress[q.id] = {
        questionId: q.id,
        status: 'pending',
        relatedTranscriptIds: [],
      };
    });

    const session: InterviewSession = {
      id: generateId(),
      scriptId: script.id,
      startTime: now,
      status: 'preparing',
      transcripts: [],
      questionProgress,
    };

    await db.sessions.add(session);
    return session;
  },

  async update(id: string, updates: Partial<InterviewSession>): Promise<void> {
    await db.sessions.update(id, updates);
  },

  async addTranscript(sessionId: string, segment: Omit<TranscriptSegment, 'id' | 'timestamp'>): Promise<void> {
    const session = await db.sessions.get(sessionId);
    if (!session) return;

    const newSegment: TranscriptSegment = {
      ...segment,
      id: generateId(),
      timestamp: Date.now(),
    };

    await db.sessions.update(sessionId, {
      transcripts: [...session.transcripts, newSegment],
    });
  },

  async updateTranscripts(sessionId: string, transcripts: TranscriptSegment[]): Promise<void> {
    await db.sessions.update(sessionId, { transcripts });
  },

  async updateQuestionProgress(
    sessionId: string,
    questionProgress: Record<string, QuestionProgress>
  ): Promise<void> {
    await db.sessions.update(sessionId, { questionProgress });
  },

  async updateQuestionStatus(
    sessionId: string,
    questionId: string,
    status: QuestionStatus
  ): Promise<void> {
    const session = await db.sessions.get(sessionId);
    if (!session) return;

    const now = Date.now();
    const progress = session.questionProgress[questionId] || {
      questionId,
      status: 'pending',
      relatedTranscriptIds: [],
    };

    const updatedProgress: QuestionProgress = {
      ...progress,
      status,
      ...(status === 'asked' && !progress.askedAt ? { askedAt: now } : {}),
      ...(status === 'answered' && !progress.answeredAt ? { answeredAt: now } : {}),
    };

    await db.sessions.update(sessionId, {
      questionProgress: {
        ...session.questionProgress,
        [questionId]: updatedProgress,
      },
      currentQuestionId: questionId,
    });
  },

  async setCurrentQuestion(sessionId: string, questionId: string | undefined): Promise<void> {
    await db.sessions.update(sessionId, { currentQuestionId: questionId });
  },

  async addNoteToQuestion(sessionId: string, questionId: string, note: string): Promise<void> {
    const session = await db.sessions.get(sessionId);
    if (!session) return;

    const progress = session.questionProgress[questionId];
    if (!progress) return;

    await db.sessions.update(sessionId, {
      questionProgress: {
        ...session.questionProgress,
        [questionId]: {
          ...progress,
          interviewerNotes: note,
        },
      },
    });
  },

  async endSession(sessionId: string): Promise<void> {
    await db.sessions.update(sessionId, {
      status: 'completed',
      endTime: Date.now(),
    });
  },

  async delete(id: string): Promise<void> {
    await db.sessions.delete(id);
  },

  async deleteByScriptId(scriptId: string): Promise<void> {
    await db.sessions.where('scriptId').equals(scriptId).delete();
  },
};
