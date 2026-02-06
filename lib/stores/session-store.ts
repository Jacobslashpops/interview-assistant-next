'use client';

import { create } from 'zustand';
import type { InterviewSession, InterviewScript, QuestionStatus, TranscriptSegment, Speaker, QuestionProgress } from '@/types';
import { sessionRepository } from '@/lib/db/repositories';
import { generateId } from '@/lib/utils/id';

interface SessionState {
  currentSession: InterviewSession | null;
  currentSpeaker: Speaker;
  isRecording: boolean;
  recordingStartTime: number | null;
  elapsedTime: number;

  // Actions
  createSession: (script: InterviewScript) => Promise<InterviewSession>;
  startSession: () => void;
  pauseSession: () => void;
  resumeSession: () => void;
  endSession: () => Promise<void>;
  switchSpeaker: () => void;
  setSpeaker: (speaker: Speaker) => void;
  addTranscript: (segment: Omit<TranscriptSegment, 'id' | 'timestamp'>) => void;
  updateTranscript: (segmentId: string, updates: Partial<TranscriptSegment>) => void;
  updateQuestionStatus: (questionId: string, status: QuestionStatus) => void;
  setCurrentQuestion: (questionId: string | undefined) => void;
  addNoteToQuestion: (questionId: string, note: string) => void;
  updateElapsedTime: () => void;
  loadSession: (sessionId: string) => Promise<void>;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  currentSession: null,
  currentSpeaker: 'interviewer',
  isRecording: false,
  recordingStartTime: null,
  elapsedTime: 0,

  createSession: async (script) => {
    const session = await sessionRepository.create(script);
    set({
      currentSession: session,
      currentSpeaker: 'interviewer',
      isRecording: false,
      recordingStartTime: null,
      elapsedTime: 0,
    });
    return session;
  },

  startSession: () => {
    const { currentSession } = get();
    if (!currentSession) return;

    const now = Date.now();
    const updatedSession: InterviewSession = {
      ...currentSession,
      status: 'in_progress',
    };

    set({
      currentSession: updatedSession,
      isRecording: true,
      recordingStartTime: now,
    });

    // 更新数据库
    sessionRepository.update(currentSession.id, { status: 'in_progress' });
  },

  pauseSession: () => {
    const { currentSession } = get();
    if (!currentSession) return;

    set({
      currentSession: { ...currentSession, status: 'paused' },
      isRecording: false,
    });

    sessionRepository.update(currentSession.id, { status: 'paused' });
  },

  resumeSession: () => {
    const { currentSession } = get();
    if (!currentSession) return;

    set({
      currentSession: { ...currentSession, status: 'in_progress' },
      isRecording: true,
    });

    sessionRepository.update(currentSession.id, { status: 'in_progress' });
  },

  endSession: async () => {
    const { currentSession } = get();
    if (!currentSession) return;

    const now = Date.now();
    const updatedSession: InterviewSession = {
      ...currentSession,
      status: 'completed',
      endTime: now,
    };

    await sessionRepository.update(currentSession.id, {
      status: 'completed',
      endTime: now,
      transcripts: updatedSession.transcripts,
      questionProgress: updatedSession.questionProgress,
    });

    set({
      currentSession: updatedSession,
      isRecording: false,
      recordingStartTime: null,
    });
  },

  switchSpeaker: () => {
    const { currentSpeaker } = get();
    set({ currentSpeaker: currentSpeaker === 'interviewer' ? 'respondent' : 'interviewer' });
  },

  setSpeaker: (speaker) => {
    set({ currentSpeaker: speaker });
  },

  addTranscript: (segment) => {
    const { currentSession } = get();
    if (!currentSession) return;

    const newSegment: TranscriptSegment = {
      ...segment,
      id: generateId(),
      timestamp: Date.now(),
    };

    const updatedSession: InterviewSession = {
      ...currentSession,
      transcripts: [...currentSession.transcripts, newSegment],
    };

    set({ currentSession: updatedSession });

    // 异步保存到数据库（防抖处理，避免频繁写入）
    debouncedSaveSession(updatedSession);
  },

  updateTranscript: (segmentId, updates) => {
    const { currentSession } = get();
    if (!currentSession) return;

    const transcripts = currentSession.transcripts.map(t =>
      t.id === segmentId ? { ...t, ...updates } : t
    );

    const updatedSession = { ...currentSession, transcripts };
    set({ currentSession: updatedSession });
    debouncedSaveSession(updatedSession);
  },

  updateQuestionStatus: async (questionId, status) => {
    const { currentSession } = get();
    if (!currentSession) return;

    const now = Date.now();
    const progress = currentSession.questionProgress[questionId] || {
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

    const updatedSession: InterviewSession = {
      ...currentSession,
      questionProgress: {
        ...currentSession.questionProgress,
        [questionId]: updatedProgress,
      },
      currentQuestionId: questionId,
    };

    set({ currentSession: updatedSession });

    // 更新数据库
    await sessionRepository.updateQuestionStatus(currentSession.id, questionId, status);
  },

  setCurrentQuestion: async (questionId) => {
    const { currentSession } = get();
    if (!currentSession) return;

    set({
      currentSession: { ...currentSession, currentQuestionId: questionId },
    });

    await sessionRepository.setCurrentQuestion(currentSession.id, questionId);
  },

  addNoteToQuestion: async (questionId, note) => {
    const { currentSession } = get();
    if (!currentSession) return;

    const progress = currentSession.questionProgress[questionId];
    if (!progress) return;

    const updatedSession: InterviewSession = {
      ...currentSession,
      questionProgress: {
        ...currentSession.questionProgress,
        [questionId]: {
          ...progress,
          interviewerNotes: note,
        },
      },
    };

    set({ currentSession: updatedSession });

    await sessionRepository.addNoteToQuestion(currentSession.id, questionId, note);
  },

  updateElapsedTime: () => {
    const { recordingStartTime, currentSession } = get();
    if (!recordingStartTime || !currentSession) return;

    const elapsed = Math.floor((Date.now() - currentSession.startTime) / 1000);
    set({ elapsedTime: elapsed });
  },

  loadSession: async (sessionId) => {
    const session = await sessionRepository.getById(sessionId);
    if (session) {
      set({
        currentSession: session,
        elapsedTime: session.endTime
          ? Math.floor((session.endTime - session.startTime) / 1000)
          : Math.floor((Date.now() - session.startTime) / 1000),
      });
    }
  },
}));

// 防抖保存函数
let saveTimeout: ReturnType<typeof setTimeout> | null = null;
function debouncedSaveSession(session: InterviewSession) {
  if (saveTimeout) {
    clearTimeout(saveTimeout);
  }
  saveTimeout = setTimeout(() => {
    sessionRepository.updateTranscripts(session.id, session.transcripts);
  }, 1000);
}
