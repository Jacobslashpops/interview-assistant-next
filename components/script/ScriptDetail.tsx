'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { InterviewScript } from '@/types';
import { useScriptStore } from '@/lib/stores';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Play, Clock, User, Calendar, CheckCircle2, Circle } from 'lucide-react';
import { formatDistanceToNow } from '@/lib/utils/date';
import { QuestionList } from '@/components/interview';

interface ScriptDetailProps {
  script: InterviewScript;
}

export function ScriptDetail({ script: initialScript }: ScriptDetailProps) {
  const router = useRouter();
  const { currentScript, setCurrentScript } = useScriptStore();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setCurrentScript(initialScript);
    setIsClient(true);
  }, [initialScript, setCurrentScript]);

  const script = currentScript || initialScript;

  if (!isClient) {
    return null;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* 返回按钮 */}
      <Link href="/">
        <Button variant="ghost">
          <ArrowLeft className="mr-2 h-4 w-4" />
          返回列表
        </Button>
      </Link>

      {/* 脚本详情卡片 */}
      <Card className="shadow-sm border-slate-200">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <CardTitle className="text-2xl">{script.title}</CardTitle>
                <Badge variant="secondary" className="bg-slate-100 text-slate-700">
                  {script.questions.length} 个问题
                </Badge>
                {script.questions.some((q) => q.isRequired) && (
                  <Badge variant="destructive" className="bg-red-50 text-red-600 border-red-200">
                    {script.questions.filter((q) => q.isRequired).length} 个必问
                  </Badge>
                )}
              </div>

              <CardDescription className="text-base mt-2">
                {script.objective || '暂无访谈目标描述'}
              </CardDescription>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500 mt-4">
                <span className="flex items-center gap-1.5">
                  <User className="h-4 w-4" />
                  {script.respondentInfo.name}
                  {script.respondentInfo.role && ` · ${script.respondentInfo.role}`}
                  {script.respondentInfo.company && ` · ${script.respondentInfo.company}`}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  预计 {script.totalEstimatedTime} 分钟
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {formatDistanceToNow(script.updatedAt)}
                </span>
              </div>
            </div>

            <Link href={`/interview/${script.id}`}>
              <Button size="lg" className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-600/20">
                <Play className="mr-2 h-4 w-4" />
                开始访谈
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent>
          {/* 问题列表预览 */}
          <div className="space-y-3">
            <h3 className="font-medium text-slate-700">问题列表</h3>
            <div className="space-y-2">
              {script.questions.map((question, index) => (
                <div
                  key={question.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 bg-white"
                >
                  <span className="text-sm text-slate-400 font-mono mt-0.5">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm text-slate-700">{question.text}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {question.isRequired && (
                        <Badge variant="outline" className="text-xs text-red-600 border-red-200">
                          必问
                        </Badge>
                      )}
                      <span className="text-xs text-slate-400">预计 {question.estimatedTime} 分钟</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
