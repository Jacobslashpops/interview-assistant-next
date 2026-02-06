'use client';

import { useState, useMemo } from 'react';
import { useScriptStore, useSessionStore } from '@/lib/stores';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { QuestionStatus } from '@/types';
import {
  CheckCircle2,
  Circle,
  CircleDot,
  SkipForward,
  HelpCircle,
  AlertCircle,
  RotateCcw,
  MessageSquare,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const statusConfig: Record<
  QuestionStatus,
  { icon: React.ReactNode; label: string; color: string }
> = {
  pending: {
    icon: <Circle className="h-3 w-3" />,
    label: '未提问',
    color: 'text-slate-400 bg-slate-100',
  },
  asked: {
    icon: <CircleDot className="h-3 w-3" />,
    label: '已提问',
    color: 'text-blue-600 bg-blue-50',
  },
  answered: {
    icon: <CheckCircle2 className="h-3 w-3" />,
    label: '已回答',
    color: 'text-green-600 bg-green-50',
  },
  partial: {
    icon: <HelpCircle className="h-3 w-3" />,
    label: '部分回答',
    color: 'text-amber-600 bg-amber-50',
  },
  skipped: {
    icon: <SkipForward className="h-3 w-3" />,
    label: '已跳过',
    color: 'text-slate-400 bg-slate-100',
  },
};

export function QuestionList() {
  const { currentScript } = useScriptStore();
  const { currentSession, updateQuestionStatus, setCurrentQuestion } = useSessionStore();
  const [activeTab, setActiveTab] = useState('all');

  const questions = currentScript?.questions || [];
  const progress = currentSession?.questionProgress || {};

  const filteredQuestions = useMemo(() => {
    switch (activeTab) {
      case 'required':
        return questions.filter((q) => q.isRequired);
      case 'pending':
        return questions.filter((q) => progress[q.id]?.status === 'pending');
      case 'completed':
        return questions.filter(
          (q) =>
            progress[q.id]?.status === 'answered' || progress[q.id]?.status === 'skipped'
        );
      default:
        return questions;
    }
  }, [questions, progress, activeTab]);

  const stats = useMemo(() => {
    const total = questions.length;
    const required = questions.filter((q) => q.isRequired).length;
    const answered = questions.filter((q) => progress[q.id]?.status === 'answered').length;
    const requiredAnswered = questions.filter(
      (q) => q.isRequired && progress[q.id]?.status === 'answered'
    ).length;
    const progressPercent = total > 0 ? Math.round((answered / total) * 100) : 0;
    return { total, required, answered, requiredAnswered, progressPercent };
  }, [questions, progress]);

  const handleStatusChange = (questionId: string, newStatus: QuestionStatus) => {
    updateQuestionStatus(questionId, newStatus);
  };

  if (!currentScript) return null;

  return (
    <Card className="h-full flex flex-col shadow-sm border-slate-200">
      <CardHeader className="pb-3 space-y-3 shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
            <MessageSquare className="h-4 w-4" />
            问题列表
          </CardTitle>
          <span className="text-xs font-medium text-slate-500">
            {stats.answered}/{stats.total}
          </span>
        </div>

        {/* 进度条 */}
        <div className="space-y-1.5">
          <Progress value={stats.progressPercent} className="h-1.5" />
          {stats.required > 0 && (
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>
                必问 {stats.requiredAnswered}/{stats.required}
              </span>
              <span>{stats.progressPercent}%</span>
            </div>
          )}
        </div>

        {/* 筛选标签 */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-4 h-7 w-full">
            <TabsTrigger value="all" className="text-[10px]">
              全部
            </TabsTrigger>
            <TabsTrigger value="required" className="text-[10px]">
              必问
            </TabsTrigger>
            <TabsTrigger value="pending" className="text-[10px]">
              待问
            </TabsTrigger>
            <TabsTrigger value="completed" className="text-[10px]">
              完成
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>

      {/* 问题列表 */}
      <ScrollArea className="flex-1 px-3">
        <div className="space-y-2 pb-3">
          {filteredQuestions.map((question, index) => {
            const questionProgress = progress[question.id];
            const status = questionProgress?.status || 'pending';
            const statusInfo = statusConfig[status];
            const isCurrent = currentSession?.currentQuestionId === question.id;

            return (
              <div
                key={question.id}
                onClick={() => setCurrentQuestion(question.id)}
                className={cn(
                  'group rounded-lg border p-2.5 cursor-pointer transition-all',
                  isCurrent
                    ? 'border-violet-400 bg-violet-50/50 shadow-sm'
                    : 'border-slate-200 hover:border-violet-200 hover:bg-slate-50',
                  status === 'answered' && 'opacity-60'
                )}
              >
                <div className="flex items-start gap-2">
                  <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p
                      className={cn(
                        'text-xs leading-relaxed',
                        status === 'answered' ? 'line-through text-slate-400' : 'text-slate-700'
                      )}
                    >
                      {question.text}
                    </p>

                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      <span
                        className={cn(
                          'flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full',
                          statusInfo.color
                        )}
                      >
                        {statusInfo.icon}
                        {statusInfo.label}
                      </span>

                      {question.isRequired && status !== 'answered' && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-50 text-red-600 flex items-center gap-0.5">
                          <AlertCircle className="h-2.5 w-2.5" />
                          必问
                        </span>
                      )}
                    </div>

                    {/* 快捷操作按钮 */}
                    <div className="flex gap-0.5 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {status === 'pending' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 text-[10px] px-2"
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            handleStatusChange(question.id, 'asked');
                          }}
                        >
                          已提问
                        </Button>
                      )}
                      {(status === 'pending' || status === 'asked') && (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 text-[10px] px-2 text-green-600"
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              handleStatusChange(question.id, 'answered');
                            }}
                          >
                            已回答
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 text-[10px] px-2 text-amber-600"
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              handleStatusChange(question.id, 'partial');
                            }}
                          >
                            部分
                          </Button>
                        </>
                      )}
                      {status !== 'skipped' && status !== 'answered' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 text-[10px] px-2 text-slate-400"
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            handleStatusChange(question.id, 'skipped');
                          }}
                        >
                          跳过
                        </Button>
                      )}
                      {status !== 'pending' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 text-[10px] px-2"
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            handleStatusChange(question.id, 'pending');
                          }}
                        >
                          <RotateCcw className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </Card>
  );
}
