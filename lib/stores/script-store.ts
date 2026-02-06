'use client';

import { create } from 'zustand';
import type { InterviewScript, Question, CreateScriptInput } from '@/types';
import { scriptRepository } from '@/lib/db/repositories';

interface ScriptState {
  scripts: InterviewScript[];
  currentScript: InterviewScript | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  loadScripts: () => Promise<void>;
  createScript: (input: CreateScriptInput) => Promise<InterviewScript>;
  updateScript: (id: string, updates: Partial<InterviewScript>) => Promise<void>;
  deleteScript: (id: string) => Promise<void>;
  setCurrentScript: (script: InterviewScript | null) => void;
  reorderQuestions: (scriptId: string, newOrder: string[]) => Promise<void>;
  updateQuestion: (scriptId: string, questionId: string, updates: Partial<Question>) => Promise<void>;
  addQuestion: (scriptId: string, text: string) => Promise<void>;
  deleteQuestion: (scriptId: string, questionId: string) => Promise<void>;
}

export const useScriptStore = create<ScriptState>((set, get) => ({
  scripts: [],
  currentScript: null,
  isLoading: false,
  error: null,

  loadScripts: async () => {
    set({ isLoading: true, error: null });
    try {
      const scripts = await scriptRepository.getAll();
      set({ scripts, isLoading: false });
    } catch (error) {
      set({ error: '加载脚本失败', isLoading: false });
    }
  },

  createScript: async (input) => {
    const script = await scriptRepository.create(input);
    await get().loadScripts();
    return script;
  },

  updateScript: async (id, updates) => {
    await scriptRepository.update(id, updates);
    await get().loadScripts();

    // 如果当前正在编辑的就是这个脚本，也更新 currentScript
    const { currentScript } = get();
    if (currentScript?.id === id) {
      set({ currentScript: { ...currentScript, ...updates, updatedAt: Date.now() } });
    }
  },

  deleteScript: async (id) => {
    await scriptRepository.delete(id);
    await get().loadScripts();

    const { currentScript } = get();
    if (currentScript?.id === id) {
      set({ currentScript: null });
    }
  },

  setCurrentScript: (script) => {
    set({ currentScript: script });
  },

  reorderQuestions: async (scriptId, newOrder) => {
    await scriptRepository.reorderQuestions(scriptId, newOrder);
    await get().loadScripts();
  },

  updateQuestion: async (scriptId, questionId, updates) => {
    await scriptRepository.updateQuestion(scriptId, questionId, updates);
    await get().loadScripts();
  },

  addQuestion: async (scriptId, text) => {
    await scriptRepository.addQuestion(scriptId, text);
    await get().loadScripts();
  },

  deleteQuestion: async (scriptId, questionId) => {
    await scriptRepository.deleteQuestion(scriptId, questionId);
    await get().loadScripts();
  },
}));
