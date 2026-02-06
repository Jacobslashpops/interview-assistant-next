'use client';

import { useMemo } from 'react';
import { useScriptStore, useSessionStore } from '@/lib/stores';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AIAnalysisPanel } from './AIAnalysisPanel';
import { Lightbulb, CheckCircle2, AlertCircle, Target, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export function TipsPanel() {
  const { currentScript } = useScriptStore();
  const { currentSession, elapsedTime, updateQuestionStatus } = useSessionStore();

  const { nextQuestion, pendingRequired, progress, timeStatus } = useMemo(() => {
    if (!currentScript || !currentSession) {
      return {
        nextQuestion: null,
        pendingRequired: [],
        progress: 0,
        timeStatus: 'normal' as const,
      };
    }

    const progress = currentScript.questions.filter(
      (q) => currentSession.questionProgress[q.id]?.status === 'answered'
    ).length;

    const pendingRequired = currentScript.questions.filter(
      (q) =>
        q.isRequired &&
        currentSession.questionProgress[q.id]?.status !== 'answered' &&
        currentSession.questionProgress[q.id]?.status !== 'skipped'
    );

    const pendingQuestions = currentScript.questions.filter(
      (q) =>
        currentSession.questionProgress[q.id]?.status === 'pending' ||
        currentSession.questionProgress[q.id]?.status === 'asked' ||
        currentSession.questionProgress[q.id]?.status === 'partial'
    );

    const currentQuestionId = currentSession.currentQuestionId;
    const nextQuestion = currentQuestionId
      ? currentScript.questions.find((q) => q.id === currentQuestionId)
      : pendingQuestions[0] || pendingRequired[0];

    const totalEstimated = currentScript.totalEstimatedTime * 60;
    const timeRatio = elapsedTime / totalEstimated;
    const timeStatus = timeRatio > 1.2 ? 'overtime' : timeRatio > 0.9 ? 'warning' : 'normal';

    return { nextQuestion, pendingRequired, progress, timeStatus };
  }, [currentScript, currentSession, elapsedTime]);

  const handleMarkAnswered = () => {
    if (nextQuestion) {
      updateQuestionStatus(nextQuestion.id, 'answered');
    }
  };

  if (!currentScript || !currentSession) return null;

  const progressPercent =
    currentScript.questions.length > 0
      ? Math.round((progress / currentScript.questions.length) * 100)
      : 0;

  return (
    <div className="h-full flex flex-col gap-4">
      {/* AI 分析面板 */}
      <AIAnalysisPanel />

      <Card className="flex-1 flex flex-col shadow-sm border-slate-200 min-h-0">
        <CardHeader className="pb-3 shrink-0 border-b">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            智能提示
          </CardTitle>
        </CardHeader>

        <ScrollArea className="flex-1">
          <CardContent className="space-y-4 pt-4">
            {/* 时间提醒 */}
            <Alert
              className={cn(
                'py-2',
                timeStatus === 'overtime'
                  ? 'border-red-200 bg-red-50'
                  : timeStatus === 'warning'
                    ? 'border-amber-200 bg-amber-50'
                    : 'border-blue-200 bg-blue-50'
              )}
            >
              <Clock
                className={cn(
                  'h-4 w-4',
                  timeStatus === 'overtime'
                    ? 'text-red-600'
                    : timeStatus === 'warning'
                      ? 'text-amber-600'
                      : 'text-blue-600'
                )}
              />
              <AlertDescription
                className={cn(
                  'text-xs',
                  timeStatus === 'overtime'
                    ? 'text-red-700'
                    : timeStatus === 'warning'
                      ? 'text-amber-700'
                      : 'text-blue-700'
                )}
              >
                {timeStatus === 'overtime' && '已超出预计时间'}
                {timeStatus === 'warning' && '接近预计时间'}
                {timeStatus === 'normal' && '时间进度正常'}
              </AlertDescription>
            </Alert>

            {/* 必问问题提醒 */}
            {pendingRequired.length > 0 && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="font-medium text-xs text-red-800">必问问题 ({pendingRequired.length})</span>
                </div>
                <ul className="space-y-1">
                  {pendingRequired.slice(0, 3).map((q, i) => (
                    <li key={q.id} className="text-xs text-red-700 flex items-start gap-1">
                      <span className="text-red-400 font-mono">{i + 1}.</span>
                      <span className="line-clamp-2">{q.text}</span>
                    </li>
                  ))}
                  {pendingRequired.length > 3 && (
                    <li className="text-[10px] text-red-500">还有 {pendingRequired.length - 3} 个必问问题...</li>
                  )}
                </ul>
              </div>
            )}

            {/* 当前/下一个问题建议 */}
            <div className="space-y-2">
              <h4 className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <Target className="h-3.5 w-3.5" />
                {currentSession.currentQuestionId ? '当前问题' : '建议提问'}
              </h4>

              {nextQuestion ? (
                <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2 shadow-sm">
                  <p className="text-xs leading-relaxed text-slate-700">{nextQuestion.text}</p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full h-7 text-xs"
                    onClick={handleMarkAnswered}
                  >
                    <CheckCircle2 className="mr-1.5 h-3 w-3 text-green-600" />
                    标记已回答
                  </Button>
                  {nextQuestion.estimatedTime && (
                    <p className="text-[10px] text-slate-400">预计 {nextQuestion.estimatedTime} 分钟</p>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center rounded-lg border border-dashed border-slate-200 bg-slate-50">
                  <div className="rounded-full bg-green-100 p-2 mb-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  </div>
                  <p className="text-xs font-medium text-green-700">所有问题已完成</p>
                </div>
              )}
            </div>

            {/* 访谈进度 */}
            <div className="space-y-1.5 pt-2 border-t">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">总体进度</span>
                <span className="font-medium text-slate-700">
                  {progress}/{currentScript.questions.length}
                </span>
              </div>
              <Progress value={progressPercent} className="h-1.5" />
            </div>
          </CardContent>
        </ScrollArea>
      </Card>
    </div>
  );
}
