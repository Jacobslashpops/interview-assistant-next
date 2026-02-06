'use client';

import { useEffect } from 'react';
import { useAIStore } from '@/lib/stores/ai-store';
import { useSessionStore } from '@/lib/stores/session-store';
import { useScriptStore } from '@/lib/stores/script-store';
import { aiService } from '@/lib/services/ai';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Brain,
  Target,
  Lightbulb,
  CheckCircle2,
  RefreshCw,
  Zap,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function AIAnalysisPanel() {
  const { settings, currentAnalysis, isAnalyzing, setCurrentAnalysis, setIsAnalyzing } =
    useAIStore();
  const { currentSession, updateQuestionStatus } = useSessionStore();

  const transcripts = currentSession?.transcripts || [];
  const questionProgress = currentSession?.questionProgress || {};
  const { currentScript: script } = useScriptStore();

  // 监听转录变化，触发 AI 分析
  useEffect(() => {
    if (!settings.enabled || !currentSession || !script) return;

    // 只取最近的几条转录
    const recentTranscripts = transcripts
      .slice(-5)
      .map((t) => `${t.speaker === 'interviewer' ? '访谈者' : '受访者'}: ${t.text}`)
      .join('\n');

    if (recentTranscripts.length < 10) return; // 内容太少不分析

    const context = {
      script: {
        title: script.title,
        objective: script.objective,
        questions: script.questions.map((q) => ({
          id: q.id,
          text: q.text,
          isRequired: q.isRequired,
        })),
      },
      session: {
        transcripts: transcripts.slice(-10),
        questionProgress: questionProgress,
      },
      currentQuestionId: currentSession.currentQuestionId,
      recentTranscripts,
    };

    aiService.requestAnalysis(context);
  }, [transcripts, settings.enabled, currentSession, script, questionProgress]);

  // 注册 AI 分析回调
  useEffect(() => {
    const unsubscribe = aiService.onAnalysis((analysis) => {
      setCurrentAnalysis(analysis);
      setIsAnalyzing(false);

      // 自动匹配问题
      if (analysis.matchedQuestionId && analysis.matchConfidence >= settings.autoMatchThreshold) {
        const progress = questionProgress[analysis.matchedQuestionId];
        if (progress && progress.status !== 'answered') {
          updateQuestionStatus(analysis.matchedQuestionId, 'answered');
        }
      }
    });

    return unsubscribe;
  }, [
    settings.autoMatchThreshold,
    questionProgress,
    updateQuestionStatus,
    setCurrentAnalysis,
    setIsAnalyzing,
  ]);

  // 手动触发分析
  const handleManualAnalyze = async () => {
    if (!currentSession || !script) return;

    setIsAnalyzing(true);

    const recentTranscripts = transcripts
      .slice(-5)
      .map((t) => `${t.speaker === 'interviewer' ? '访谈者' : '受访者'}: ${t.text}`)
      .join('\n');

    const context = {
      script: {
        title: script.title,
        objective: script.objective,
        questions: script.questions.map((q) => ({
          id: q.id,
          text: q.text,
          isRequired: q.isRequired,
        })),
      },
      session: {
        transcripts: transcripts.slice(-10),
        questionProgress: questionProgress,
      },
      currentQuestionId: currentSession.currentQuestionId,
      recentTranscripts,
    };

    await aiService.analyzeNow(context);
  };

  if (!settings.enabled) {
    return (
      <Card className="border-dashed border-slate-300">
        <CardContent className="p-6 text-center">
          <Sparkles className="h-8 w-8 mx-auto mb-3 text-slate-300" />
          <p className="text-sm text-slate-500 mb-2">AI 分析已禁用</p>
          <p className="text-xs text-slate-400">在设置中启用 AI 分析功能</p>
        </CardContent>
      </Card>
    );
  }

  if (!currentAnalysis) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-violet-500" />
              <span className="text-sm font-medium">AI 分析</span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={handleManualAnalyze}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
              ) : (
                <Zap className="h-3 w-3 mr-1" />
              )}
              {isAnalyzing ? '分析中...' : '立即分析'}
            </Button>
          </div>
          <p className="text-xs text-slate-400 text-center py-4">
            等待对话内容...
            <br />
            停止说话后 {settings.analysisInterval} 秒自动分析
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-violet-200 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Brain className="h-4 w-4 text-violet-500" />
            AI 分析结果
          </CardTitle>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleManualAnalyze}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? <RefreshCw className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* 匹配结果 */}
        {currentAnalysis.matchedQuestionId && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Target className="h-3 w-3" />
              匹配到问题
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant={currentAnalysis.matchConfidence >= settings.autoMatchThreshold ? 'default' : 'outline'}
                className={cn(currentAnalysis.matchConfidence >= settings.autoMatchThreshold && 'bg-green-600')}
              >
                {Math.round(currentAnalysis.matchConfidence * 100)}% 置信度
              </Badge>
              {currentAnalysis.matchConfidence >= settings.autoMatchThreshold && (
                <span className="text-xs text-green-600 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  已自动标记
                </span>
              )}
            </div>
          </div>
        )}

        {/* 完整度评估 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">回答完整度</span>
            <span className="font-medium">{Math.round(currentAnalysis.completeness * 100)}%</span>
          </div>
          <Progress value={currentAnalysis.completeness * 100} className="h-1.5" />
        </div>

        {/* 关键点 */}
        {currentAnalysis.keyPoints.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Zap className="h-3 w-3" />
              关键信息
            </div>
            <ul className="space-y-1">
              {currentAnalysis.keyPoints.map((point, i) => (
                <li key={i} className="text-xs text-slate-700 flex items-start gap-1.5">
                  <span className="text-violet-500 mt-0.5">•</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 追问建议 */}
        {currentAnalysis.followUpNeeded && currentAnalysis.followUpQuestions.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-amber-600">
              <Lightbulb className="h-3 w-3" />
              追问建议
            </div>
            <div className="space-y-1.5">
              {currentAnalysis.followUpQuestions.map((q, i) => (
                <div
                  key={i}
                  className="text-xs p-2 rounded bg-amber-50 border border-amber-100 text-amber-800"
                >
                  {q}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 下一步建议 */}
        {currentAnalysis.nextQuestionId && (
          <div className="pt-2 border-t">
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
              <Target className="h-3 w-3" />
              建议下一个问题
            </div>
            <p className="text-xs text-slate-700 line-clamp-2">
              {script?.questions.find((q) => q.id === currentAnalysis.nextQuestionId)?.text}
            </p>
          </div>
        )}

        {/* AI 思考过程 */}
        {currentAnalysis.reasoning && (
          <div className="pt-2 border-t">
            <details className="text-xs">
              <summary className="text-slate-400 cursor-pointer hover:text-slate-600">AI 思考过程</summary>
              <p className="mt-2 text-slate-500 leading-relaxed">{currentAnalysis.reasoning}</p>
            </details>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
