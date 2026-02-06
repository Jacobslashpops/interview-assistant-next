'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AIConfig, AISettings, DialogAnalysis } from '@/types/ai';
import { DEFAULT_AI_SETTINGS } from '@/types/ai';
import { aiService } from '@/lib/services/ai';
import { generateId } from '@/lib/utils/id';

interface AIState {
  settings: AISettings;
  currentAnalysis: DialogAnalysis | null;
  isAnalyzing: boolean;
  lastError: string | null;

  // Actions
  addConfig: (config: Omit<AIConfig, 'id'>) => void;
  updateConfig: (id: string, updates: Partial<AIConfig>) => void;
  deleteConfig: (id: string) => void;
  setDefaultConfig: (id: string) => void;
  setEnabled: (enabled: boolean) => void;
  setAnalysisInterval: (interval: number) => void;
  setAutoMatchThreshold: (threshold: number) => void;
  setPromptTemplate: (template: string) => void;
  setCurrentAnalysis: (analysis: DialogAnalysis | null) => void;
  setIsAnalyzing: (isAnalyzing: boolean) => void;
  setLastError: (error: string | null) => void;

  // 初始化 AI 服务
  initializeAIService: () => void;
  // 获取默认配置
  getDefaultConfig: () => AIConfig | undefined;
}

export const useAIStore = create<AIState>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_AI_SETTINGS,
      currentAnalysis: null,
      isAnalyzing: false,
      lastError: null,

      addConfig: (config) => {
        const newConfig: AIConfig = {
          ...config,
          id: generateId(),
        };

        set((state) => {
          // 如果是第一个配置，设为默认
          const isFirst = state.settings.configs.length === 0;
          return {
            settings: {
              ...state.settings,
              configs: [...state.settings.configs, newConfig],
              defaultConfigId: isFirst ? newConfig.id : state.settings.defaultConfigId,
            },
          };
        });

        // 如果是第一个配置，初始化服务
        if (get().settings.configs.length === 0) {
          aiService.setConfig(newConfig);
        }
      },

      updateConfig: (id, updates) => {
        set((state) => ({
          settings: {
            ...state.settings,
            configs: state.settings.configs.map((c) =>
              c.id === id ? { ...c, ...updates } : c
            ),
          },
        }));

        // 如果更新的是当前使用的配置，重新初始化服务
        const defaultConfig = get().getDefaultConfig();
        if (defaultConfig?.id === id) {
          const updatedConfig = get().settings.configs.find(c => c.id === id);
          if (updatedConfig) {
            aiService.setConfig(updatedConfig);
          }
        }
      },

      deleteConfig: (id) => {
        set((state) => {
          const newConfigs = state.settings.configs.filter((c) => c.id !== id);
          const newDefaultId =
            state.settings.defaultConfigId === id
              ? newConfigs[0]?.id
              : state.settings.defaultConfigId;

          return {
            settings: {
              ...state.settings,
              configs: newConfigs,
              defaultConfigId: newDefaultId,
            },
          };
        });

        // 如果删除的是当前配置，重新初始化
        const defaultConfig = get().getDefaultConfig();
        if (defaultConfig) {
          aiService.setConfig(defaultConfig);
        } else {
          aiService.clearConfig();
        }
      },

      setDefaultConfig: (id) => {
        set((state) => ({
          settings: {
            ...state.settings,
            defaultConfigId: id,
          },
        }));

        // 初始化 AI 服务
        const config = get().settings.configs.find(c => c.id === id);
        if (config) {
          aiService.setConfig(config);
        }
      },

      setEnabled: (enabled) => {
        set((state) => ({
          settings: {
            ...state.settings,
            enabled,
          },
        }));
      },

      setAnalysisInterval: (interval) => {
        set((state) => ({
          settings: {
            ...state.settings,
            analysisInterval: interval,
          },
        }));
        aiService.setDebounceInterval(interval * 1000);
      },

      setAutoMatchThreshold: (threshold) => {
        set((state) => ({
          settings: {
            ...state.settings,
            autoMatchThreshold: threshold,
          },
        }));
      },

      setPromptTemplate: (template) => {
        set((state) => ({
          settings: {
            ...state.settings,
            promptTemplate: template,
          },
        }));
      },

      setCurrentAnalysis: (analysis) => {
        set({ currentAnalysis: analysis });
      },

      setIsAnalyzing: (isAnalyzing) => {
        set({ isAnalyzing });
      },

      setLastError: (error) => {
        set({ lastError: error });
      },

      initializeAIService: () => {
        const config = get().getDefaultConfig();
        if (config) {
          aiService.setConfig(config);
          aiService.setDebounceInterval(get().settings.analysisInterval * 1000);
        }
      },

      getDefaultConfig: () => {
        const { settings } = get();
        return settings.configs.find((c) => c.id === settings.defaultConfigId);
      },
    }),
    {
      name: 'ai-settings-storage',
      partialize: (state) => ({ settings: state.settings }),
    }
  )
);

// 导出 AI 提供商信息
import { AI_PROVIDERS } from '@/types/ai';
export { AI_PROVIDERS };
export type { AIConfig, AISettings };
