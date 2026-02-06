'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { useSessionStore, useScriptStore } from '@/lib/stores';
import { useSpeechRecognition } from '@/lib/hooks/use-speech';
import { QuestionList } from './QuestionList';
import { TranscriptPanel } from './TranscriptPanel';
import { SpeakerToggle } from './SpeakerToggle';
import { InterviewControls } from './InterviewControls';
import { TipsPanel } from './TipsPanel';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Mic, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

interface InterviewPanelProps {
  scriptId: string;
}

export function InterviewPanel({ scriptId }: InterviewPanelProps) {
  const router = useRouter();
  const {
    currentSession,
    currentSpeaker,
    isRecording,
    elapsedTime,
    addTranscript,
    switchSpeaker,
    updateElapsedTime,
  } = useSessionStore();
  const { currentScript, setCurrentScript } = useScriptStore();

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const transcriptContainerRef = useRef<HTMLDivElement>(null);
  const speakerRef = useRef(currentSpeaker);
  const [isInitialized, setIsInitialized] = useState(false);

  // 同步 speaker ref
  useEffect(() => {
    speakerRef.current = currentSpeaker;
  }, [currentSpeaker]);

  // 初始化会话
  useEffect(() => {
    if (!isInitialized) {
      const initSession = async () => {
        // 从数据库加载脚本
        const { scriptRepository } = await import('@/lib/db/repositories');
        const script = await scriptRepository.getById(scriptId);

        if (script) {
          setCurrentScript(script);
          await useSessionStore.getState().createSession(script);
          setIsInitialized(true);
        } else {
          router.push('/');
        }
      };

      initSession();
    }
  }, [scriptId, isInitialized, setCurrentScript, router]);

  // 语音识别
  const {
    isListening,
    interimTranscript,
    error: speechError,
    startListening,
    stopListening,
    isSupported,
  } = useSpeechRecognition({
    onResult: useCallback(
      (text: string, isFinal: boolean) => {
        if (isFinal) {
          addTranscript({
            text,
            speaker: speakerRef.current,
            confidence: 0.9,
            isFinal: true,
          });
        }
      },
      [addTranscript]
    ),
  });

  // 同步录音状态
  useEffect(() => {
    if (isRecording && !isListening && isSupported) {
      startListening();
    } else if (!isRecording && isListening) {
      stopListening();
    }
  }, [isRecording, isListening, startListening, stopListening, isSupported]);

  // 计时器
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        updateElapsedTime();
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording, updateElapsedTime]);

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && isRecording) {
        e.preventDefault();
        useSessionStore.getState().switchSpeaker();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRecording]);

  const handleEndInterview = () => {
    // 导航到回顾页面
    const sessionId = currentSession?.id;
    if (sessionId) {
      router.push(`/review/${sessionId}`);
    }
  };

  if (!currentSession || !currentScript) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-slate-500">加载中...</p>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-7rem)] flex flex-col gap-4">
      {/* 顶部状态栏 */}
      <Card className="shadow-sm border-slate-200">
        <div className="p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full shrink-0',
                  isRecording ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'
                )}
              >
                <Mic className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-900">{isRecording ? '正在录音' : '已暂停'}</span>
                  {isRecording && (
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                    </span>
                  )}
                </div>
                {interimTranscript && (
                  <span className="text-sm text-slate-500 line-clamp-1">{interimTranscript}</span>
                )}
              </div>
            </div>

            <InterviewControls elapsedTime={elapsedTime} onEndInterview={handleEndInterview} />
          </div>

          {speechError && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{speechError.message}</AlertDescription>
            </Alert>
          )}

          {!isSupported && (
            <Alert className="mt-4 border-amber-200 bg-amber-50 text-amber-800">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>您的浏览器不支持语音识别，请使用 Chrome、Edge 或 Safari</AlertDescription>
            </Alert>
          )}
        </div>
      </Card>

      {/* 三栏布局 - 响应式 */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0">
        {/* 左侧：问题列表 - 移动端可折叠 */}
        <div className="hidden lg:block lg:col-span-3 min-h-0 overflow-hidden">
          <QuestionList />
        </div>

        {/* 中间：转录面板 */}
        <div className="col-span-1 lg:col-span-6 min-h-0 flex flex-col gap-4">
          <TranscriptPanel ref={transcriptContainerRef} interimTranscript={interimTranscript} />
          <SpeakerToggle currentSpeaker={currentSpeaker} onSwitch={switchSpeaker} disabled={!isRecording} />
        </div>

        {/* 右侧：提示面板 */}
        <div className="hidden lg:block lg:col-span-3 min-h-0 overflow-hidden">
          <TipsPanel />
        </div>
      </div>

      {/* 移动端：底部标签页切换 */}
      <div className="lg:hidden">
        <MobileTabs />
      </div>
    </div>
  );
}

// 移动端标签页组件
function MobileTabs() {
  const [activeTab, setActiveTab] = useState<'questions' | 'transcript' | 'tips'>('transcript');

  return (
    <Card className="p-2">
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('questions')}
          className={cn(
            'flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors',
            activeTab === 'questions'
              ? 'bg-violet-100 text-violet-700'
              : 'text-slate-600 hover:bg-slate-100'
          )}
        >
          问题
        </button>
        <button
          onClick={() => setActiveTab('transcript')}
          className={cn(
            'flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors',
            activeTab === 'transcript'
              ? 'bg-violet-100 text-violet-700'
              : 'text-slate-600 hover:bg-slate-100'
          )}
        >
          转录
        </button>
        <button
          onClick={() => setActiveTab('tips')}
          className={cn(
            'flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors',
            activeTab === 'tips' ? 'bg-violet-100 text-violet-700' : 'text-slate-600 hover:bg-slate-100'
          )}
        >
          提示
        </button>
      </div>

      <div className="mt-4">
        {activeTab === 'questions' && <QuestionList />}
        {activeTab === 'tips' && <TipsPanel />}
      </div>
    </Card>
  );
}
