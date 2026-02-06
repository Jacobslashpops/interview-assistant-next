'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSessionStore, useScriptStore } from '@/lib/stores';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import type { ExportFormat } from '@/types';
import { exportData } from '@/lib/utils/export';
import { FileJson, FileText, FileCode, Check, CheckCircle2, User, Clock } from 'lucide-react';
import { formatDuration } from '@/lib/utils/date';

interface ExportPanelProps {
  sessionId: string;
}

export function ExportPanel({ sessionId }: ExportPanelProps) {
  const router = useRouter();
  const { currentSession, loadSession } = useSessionStore();
  const { currentScript } = useScriptStore();
  const [exported, setExported] = useState<ExportFormat | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 加载会话数据
  useState(() => {
    const init = async () => {
      await loadSession(sessionId);
      setIsLoading(false);
    };
    init();
  });

  if (isLoading || !currentSession || !currentScript) {
    return (
      <Card className="max-w-lg mx-auto">
        <CardContent className="p-8 text-center">
          <p className="text-slate-500">加载中...</p>
        </CardContent>
      </Card>
    );
  }

  const answered = currentScript.questions.filter(
    (q) => currentSession.questionProgress[q.id]?.status === 'answered'
  );

  const progressPercent = Math.round((answered.length / currentScript.questions.length) * 100);

  const handleExport = (format: ExportFormat) => {
    exportData(currentScript, currentSession, format);
    setExported(format);
  };

  const handleClose = () => {
    router.push('/');
    useScriptStore.getState().setCurrentScript(null);
    useSessionStore.setState({
      currentSession: null,
      isRecording: false,
      recordingStartTime: null,
      elapsedTime: 0,
    });
  };

  return (
    <div className="max-w-2xl mx-auto pb-20 lg:pb-0">
      <Card className="shadow-lg border-slate-200">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl">访谈完成！</CardTitle>
          <CardDescription>请选择导出格式保存您的访谈记录</CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* 统计信息 */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-xl bg-slate-50">
              <User className="h-5 w-5 mx-auto mb-2 text-slate-400" />
              <p className="text-xs text-slate-500">受访者</p>
              <p className="font-semibold text-slate-900">{currentScript.respondentInfo.name}</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-green-50">
              <CheckCircle2 className="h-5 w-5 mx-auto mb-2 text-green-500" />
              <p className="text-xs text-slate-500">完成问题</p>
              <p className="font-semibold text-slate-900">
                {answered.length}/{currentScript.questions.length}
              </p>
            </div>
            <div className="text-center p-4 rounded-xl bg-slate-50">
              <Clock className="h-5 w-5 mx-auto mb-2 text-slate-400" />
              <p className="text-xs text-slate-500">访谈时长</p>
              <p className="font-semibold text-slate-900">
                {formatDuration(
                  currentSession.endTime
                    ? Math.floor((currentSession.endTime - currentSession.startTime) / 1000)
                    : 0
                )}
              </p>
            </div>
          </div>

          {/* 进度条 */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">完成度</span>
              <span className="font-medium">{progressPercent}%</span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>

          <Separator />

          {/* 导出选项 */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">
              选择导出格式
            </h3>

            <div className="grid gap-3">
              {[
                {
                  format: 'json' as const,
                  icon: FileCode,
                  label: 'JSON 格式',
                  desc: '完整数据，可重新导入',
                  color: 'bg-blue-50 text-blue-600',
                },
                {
                  format: 'markdown' as const,
                  icon: FileText,
                  label: 'Markdown 格式',
                  desc: '适合阅读和整理',
                  color: 'bg-purple-50 text-purple-600',
                },
                {
                  format: 'txt' as const,
                  icon: FileJson,
                  label: '纯文本格式',
                  desc: '仅转录内容',
                  color: 'bg-slate-100 text-slate-600',
                },
              ].map(({ format, icon: Icon, label, desc, color }) => (
                <Button
                  key={format}
                  variant="outline"
                  className="justify-start h-auto py-4 px-4 relative hover:border-violet-300"
                  onClick={() => handleExport(format)}
                >
                  <div className="flex items-center w-full">
                    <div className={`h-10 w-10 rounded-lg ${color} flex items-center justify-center mr-4`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="text-left flex-1">
                      <div className="font-medium text-slate-900">{label}</div>
                      <div className="text-sm text-slate-500">{desc}</div>
                    </div>
                    {exported === format && (
                      <div className="flex items-center gap-1 text-green-600">
                        <Check className="h-5 w-5" />
                        <span className="text-sm">已导出</span>
                      </div>
                    )}
                  </div>
                </Button>
              ))}
            </div>
          </div>

          <Button onClick={handleClose} className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700">
            完成并返回
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
