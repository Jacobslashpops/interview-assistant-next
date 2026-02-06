'use client';

import { forwardRef, useEffect } from 'react';
import { useSessionStore } from '@/lib/stores';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatTime } from '@/lib/utils/date';
import { cn } from '@/lib/utils';
import { Headphones, PenLine } from 'lucide-react';

interface TranscriptPanelProps {
  interimTranscript: string;
}

export const TranscriptPanel = forwardRef<HTMLDivElement, TranscriptPanelProps>(
  ({ interimTranscript }, ref) => {
    const { currentSession, currentSpeaker } = useSessionStore();
    const transcripts = currentSession?.transcripts || [];

    // 自动滚动到底部
    useEffect(() => {
      if (ref && 'current' in ref && ref.current) {
        ref.current.scrollTop = ref.current.scrollHeight;
      }
    }, [transcripts, interimTranscript, ref]);

    return (
      <Card className="flex-1 flex flex-col min-h-0 shadow-sm border-slate-200">
        <CardHeader className="pb-3 shrink-0 border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
              <PenLine className="h-4 w-4" />
              实时转录
            </CardTitle>
            <span className="text-xs text-slate-500">{transcripts.length} 条</span>
          </div>
        </CardHeader>

        <ScrollArea ref={ref} className="flex-1">
          <div className="p-4 space-y-4">
            {transcripts.length === 0 && !interimTranscript && (
              <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                <div className="rounded-full bg-slate-100 p-3 mb-3">
                  <Headphones className="h-6 w-6" />
                </div>
                <p className="text-sm font-medium">等待语音输入</p>
                <p className="text-xs mt-1">点击开始访谈启动录音</p>
              </div>
            )}

            {transcripts.map((segment) => (
              <div
                key={segment.id}
                className={cn(
                  'flex gap-3',
                  segment.speaker === 'interviewer' ? 'flex-row-reverse' : ''
                )}
              >
                <Avatar
                  className={cn(
                    'h-8 w-8 shrink-0 border-2',
                    segment.speaker === 'interviewer'
                      ? 'bg-violet-100 border-violet-200 text-violet-600'
                      : 'bg-emerald-100 border-emerald-200 text-emerald-600'
                  )}
                >
                  <AvatarFallback className="text-xs font-medium">
                    {segment.speaker === 'interviewer' ? '访' : '答'}
                  </AvatarFallback>
                </Avatar>

                <div
                  className={cn(
                    'flex-1 max-w-[80%]',
                    segment.speaker === 'interviewer' ? 'text-right' : ''
                  )}
                >
                  <div
                    className={cn(
                      'inline-block rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm',
                      segment.speaker === 'interviewer'
                        ? 'bg-violet-600 text-white rounded-tr-sm'
                        : 'bg-white border border-slate-200 rounded-tl-sm text-slate-700'
                    )}
                  >
                    {segment.text}
                  </div>

                  <div
                    className={cn(
                      'flex items-center gap-2 mt-1 text-[10px] text-slate-400',
                      segment.speaker === 'interviewer' ? 'justify-end' : ''
                    )}
                  >
                    <span>{formatTime(segment.timestamp)}</span>
                    {segment.confidence < 0.8 && <span className="text-amber-500">识别率低</span>}
                  </div>
                </div>
              </div>
            ))}

            {/* 临时转录 */}
            {interimTranscript && (
              <div
                className={cn(
                  'flex gap-3 opacity-70',
                  currentSpeaker === 'interviewer' ? 'flex-row-reverse' : ''
                )}
              >
                <Avatar
                  className={cn(
                    'h-8 w-8 shrink-0 border-2',
                    currentSpeaker === 'interviewer'
                      ? 'bg-violet-100 border-violet-200 text-violet-600'
                      : 'bg-emerald-100 border-emerald-200 text-emerald-600'
                  )}
                >
                  <AvatarFallback className="text-xs font-medium">
                    {currentSpeaker === 'interviewer' ? '访' : '答'}
                  </AvatarFallback>
                </Avatar>

                <div
                  className={cn(
                    'flex-1 max-w-[80%]',
                    currentSpeaker === 'interviewer' ? 'text-right' : ''
                  )}
                >
                  <div
                    className={cn(
                      'inline-block rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm',
                      currentSpeaker === 'interviewer'
                        ? 'bg-violet-600 text-white rounded-tr-sm'
                        : 'bg-white border border-slate-200 rounded-tl-sm text-slate-700'
                    )}
                  >
                    {interimTranscript}
                    <span className="inline-block w-0.5 h-4 ml-1 bg-current animate-pulse align-middle" />
                  </div>

                  <div
                    className={cn(
                      'flex items-center gap-2 mt-1 text-[10px] text-slate-400',
                      currentSpeaker === 'interviewer' ? 'justify-end' : ''
                    )}
                  >
                    <span>识别中...</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </Card>
    );
  }
);

TranscriptPanel.displayName = 'TranscriptPanel';
