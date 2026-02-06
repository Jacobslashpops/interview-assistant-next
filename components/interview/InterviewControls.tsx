'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSessionStore, useScriptStore } from '@/lib/stores';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDuration } from '@/lib/utils/date';
import { Play, Pause, Square, Clock, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InterviewControlsProps {
  elapsedTime: number;
  onEndInterview: () => void;
}

export function InterviewControls({ elapsedTime, onEndInterview }: InterviewControlsProps) {
  const router = useRouter();
  const { currentScript } = useScriptStore();
  const { currentSession, isRecording, startSession, pauseSession, resumeSession, endSession } =
    useSessionStore();

  const [showConfirm, setShowConfirm] = useState(false);

  const handleStart = () => {
    startSession();
  };

  const handlePause = () => {
    pauseSession();
  };

  const handleResume = () => {
    resumeSession();
  };

  const handleEnd = async () => {
    if (!showConfirm) {
      setShowConfirm(true);
      setTimeout(() => setShowConfirm(false), 3000);
      return;
    }

    await endSession();
    const sessionId = currentSession?.id;
    if (sessionId) {
      router.push(`/review/${sessionId}`);
    }
  };

  // 计算预计剩余时间
  const estimatedRemaining = currentScript
    ? Math.max(0, currentScript.totalEstimatedTime * 60 - elapsedTime)
    : 0;

  // 检查是否有未完成的必问问题
  const requiredPending =
    currentScript?.questions.filter(
      (q) => q.isRequired && currentSession?.questionProgress[q.id]?.status !== 'answered'
    ).length || 0;

  const status = currentSession?.status;

  if (status === 'preparing') {
    return (
      <Button
        onClick={handleStart}
        size="lg"
        className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-600/20"
      >
        <Play className="mr-2 h-5 w-5" />
        开始访谈
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* 时间显示 */}
      <div className="flex items-center gap-2 px-3 py-2 bg-slate-100 rounded-lg border border-slate-200">
        <Clock className="h-4 w-4 text-slate-500" />
        <span className="font-mono font-semibold text-lg tabular-nums text-slate-700">
          {formatDuration(elapsedTime)}
        </span>
        {estimatedRemaining > 0 && (
          <span className="text-sm text-slate-400">/ {formatDuration(estimatedRemaining)}</span>
        )}
      </div>

      {/* 必问问题提醒 */}
      {requiredPending > 0 && (
        <Badge variant="destructive" className="h-9 px-3 gap-1 bg-red-50 text-red-600 border-red-200">
          <AlertCircle className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{requiredPending} 个必问</span>
          <span className="sm:hidden">{requiredPending}</span>
        </Badge>
      )}

      {/* 控制按钮 */}
      <div className="flex items-center gap-2">
        {isRecording ? (
          <Button variant="outline" onClick={handlePause} className="gap-2">
            <Pause className="h-4 w-4" />
            <span className="hidden sm:inline">暂停</span>
          </Button>
        ) : status === 'paused' ? (
          <Button onClick={handleResume} className="gap-2 bg-gradient-to-r from-violet-600 to-indigo-600">
            <Play className="h-4 w-4" />
            <span className="hidden sm:inline">继续</span>
          </Button>
        ) : null}

        <Button
          variant={showConfirm ? 'destructive' : 'outline'}
          onClick={handleEnd}
          className={cn('gap-2', showConfirm && 'animate-pulse')}
        >
          <Square className="h-4 w-4" />
          <span className="hidden sm:inline">{showConfirm ? '确认?' : '结束'}</span>
        </Button>
      </div>
    </div>
  );
}
