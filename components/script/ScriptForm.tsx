'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CreateScriptInput } from '@/types';
import { useScriptStore } from '@/lib/stores';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Sparkles, FileText, User, ListTodo } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function ScriptForm() {
  const router = useRouter();
  const { createScript } = useScriptStore();

  const [formData, setFormData] = useState<CreateScriptInput>({
    title: '',
    objective: '',
    respondentName: '',
    respondentRole: '',
    respondentCompany: '',
    questionsText: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof CreateScriptInput, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof CreateScriptInput, string>> = {};

    if (!formData.title.trim()) {
      newErrors.title = '请输入访谈标题';
    }
    if (!formData.respondentName.trim()) {
      newErrors.respondentName = '请输入受访者姓名';
    }
    if (!formData.questionsText.trim()) {
      newErrors.questionsText = '请至少输入一个问题';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const script = await createScript(formData);
      router.push(`/scripts/${script.id}`);
    } catch (error) {
      console.error('Failed to create script:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Link href="/" className="inline-block mb-4">
        <Button variant="ghost">
          <ArrowLeft className="mr-2 h-4 w-4" />
          返回
        </Button>
      </Link>

      <Card className="shadow-lg border-slate-200">
        <CardHeader className="space-y-1 pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-violet-100">
              <Sparkles className="h-5 w-5 text-violet-600" />
            </div>
            <CardTitle className="text-2xl">新建访谈脚本</CardTitle>
          </div>
          <CardDescription>
            创建访谈脚本，支持批量导入问题和标记必问问题
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 基本信息 */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <FileText className="h-4 w-4 text-violet-500" />
                基本信息
              </div>

              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">
                    访谈标题 <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="例如：用户体验调研访谈"
                    value={formData.title}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className={cn(errors.title && 'border-red-500')}
                  />
                  {errors.title && <p className="text-xs text-red-500">{errors.title}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="objective">访谈目标</Label>
                  <Textarea
                    id="objective"
                    placeholder="描述这次访谈的主要目标..."
                    value={formData.objective}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                      setFormData({ ...formData, objective: e.target.value })
                    }
                    rows={2}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* 受访者信息 */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <User className="h-4 w-4 text-violet-500" />
                受访者信息
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="respondentName">
                    姓名 <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="respondentName"
                    placeholder="张三"
                    value={formData.respondentName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData({ ...formData, respondentName: e.target.value })
                    }
                    className={cn(errors.respondentName && 'border-red-500')}
                  />
                  {errors.respondentName && (
                    <p className="text-xs text-red-500">{errors.respondentName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="respondentRole">职位</Label>
                  <Input
                    id="respondentRole"
                    placeholder="产品经理"
                    value={formData.respondentRole}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData({ ...formData, respondentRole: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="respondentCompany">公司/组织</Label>
                <Input
                  id="respondentCompany"
                  placeholder="某某科技有限公司"
                  value={formData.respondentCompany}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData({ ...formData, respondentCompany: e.target.value })
                  }
                />
              </div>
            </div>

            <Separator />

            {/* 问题列表 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <ListTodo className="h-4 w-4 text-violet-500" />
                  问题列表
                </div>
                <span className="text-xs text-slate-500">每行一个问题，【必问】标记必问</span>
              </div>

              <div className="space-y-2">
                <Textarea
                  placeholder={`示例：
请简单介绍一下您的工作背景【必问】
您目前使用什么工具来管理团队？
您遇到过什么痛点？【必问】
对我们的产品有什么建议？`}
                  rows={10}
                  value={formData.questionsText}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setFormData({ ...formData, questionsText: e.target.value })
                  }
                  className={cn('font-mono text-sm', errors.questionsText && 'border-red-500')}
                />
                {errors.questionsText && <p className="text-xs text-red-500">{errors.questionsText}</p>}
              </div>
            </div>

            {/* 提交按钮 */}
            <div className="flex gap-3 pt-4 border-t">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
              >
                {isSubmitting ? '创建中...' : '创建脚本'}
              </Button>
              <Link href="/">
                <Button type="button" variant="outline">
                  取消
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
