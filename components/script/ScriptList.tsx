'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useScriptStore } from '@/lib/stores';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  Clock,
  User,
  Play,
  Trash2,
  Plus,
  MoreVertical,
  Calendar,
} from 'lucide-react';
import { formatDistanceToNow } from '@/lib/utils/date';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function ScriptList() {
  const { scripts, isLoading, loadScripts, deleteScript } = useScriptStore();

  useEffect(() => {
    loadScripts();
  }, [loadScripts]);

  const handleDelete = async (e: React.MouseEvent, scriptId: string) => {
    e.stopPropagation();
    if (confirm('确定要删除这个脚本吗？')) {
      await deleteScript(scriptId);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-slate-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* 头部 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">访谈脚本</h2>
          <p className="text-sm text-slate-500 mt-1">共 {scripts.length} 个脚本</p>
        </div>
        <Link href="/scripts/new">
          <Button className="shadow-lg shadow-violet-600/20">
            <Plus className="mr-2 h-4 w-4" />
            新建脚本
          </Button>
        </Link>
      </div>

      {scripts.length === 0 ? (
        <Card className="border-dashed border-2">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-slate-100 p-4 mb-4">
              <FileText className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">还没有访谈脚本</h3>
            <p className="text-sm text-slate-500 mb-6 text-center max-w-sm">
              创建一个新的脚本来开始你的访谈
            </p>
            <Link href="/scripts/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                创建脚本
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {scripts.map((script) => (
            <Card
              key={script.id}
              className="group cursor-pointer hover:shadow-lg hover:border-violet-200 transition-all duration-200"
            >
              <CardContent className="p-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* 左侧信息 */}
                  <div className="flex-1 min-w-0">
                    <Link href={`/scripts/${script.id}`} className="block">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg text-slate-900">{script.title}</h3>
                        <Badge variant="secondary" className="bg-slate-100 text-slate-700">
                          {script.questions.length} 个问题
                        </Badge>
                        {script.questions.some((q) => q.isRequired) && (
                          <Badge variant="destructive" className="bg-red-50 text-red-600 border-red-200">
                            {script.questions.filter((q) => q.isRequired).length} 个必问
                          </Badge>
                        )}
                      </div>

                      <p className="text-sm text-slate-500 mb-3 line-clamp-1">
                        {script.objective || '暂无访谈目标描述'}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5" />
                          {script.respondentInfo.name}
                          {script.respondentInfo.role && ` · ${script.respondentInfo.role}`}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          预计 {script.totalEstimatedTime} 分钟
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDistanceToNow(script.updatedAt)}
                        </span>
                      </div>
                    </Link>
                  </div>

                  {/* 右侧操作 */}
                  <div className="flex items-center gap-2 shrink-0">
                    <Link href={`/interview/${script.id}`}>
                      <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-600/20">
                        <Play className="mr-2 h-4 w-4" />
                        开始访谈
                      </Button>
                    </Link>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={(e: React.MouseEvent) => handleDelete(e, script.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          删除
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
