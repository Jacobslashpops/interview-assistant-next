'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Speaker } from '@/types';
import { ArrowRightLeft, Keyboard } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SpeakerToggleProps {
  currentSpeaker: Speaker;
  onSwitch: () => void;
  disabled?: boolean;
}

export function SpeakerToggle({ currentSpeaker, onSwitch, disabled }: SpeakerToggleProps) {
  return (
    <Card className="shadow-sm border-slate-200">
      <div className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center justify-center sm:justify-start gap-3">
            {/* 访谈者 */}
            <div
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 flex-1 sm:flex-none justify-center',
                currentSpeaker === 'interviewer'
                  ? 'bg-gradient-to-br from-violet-600 to-violet-700 text-white shadow-lg shadow-violet-600/25'
                  : 'bg-slate-100 text-slate-500'
              )}
            >
              <div
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium',
                  currentSpeaker === 'interviewer' ? 'bg-white/20' : 'bg-white'
                )}
              >
                访
              </div>
              <div className="text-left min-w-[60px]">
                <div className="font-medium text-sm">访谈者</div>
                <div className="text-[10px] opacity-80">
                  {currentSpeaker === 'interviewer' ? '正在说话' : '等待'}
                </div>
              </div>
              {currentSpeaker === 'interviewer' && (
                <span className="relative flex h-2 w-2 ml-1">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                </span>
              )}
            </div>

            {/* 切换按钮 */}
            <Button variant="outline" size="sm" onClick={onSwitch} disabled={disabled} className="h-10 px-3 shrink-0">
              <ArrowRightLeft className="h-4 w-4" />
            </Button>

            {/* 受访者 */}
            <div
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 flex-1 sm:flex-none justify-center',
                currentSpeaker === 'respondent'
                  ? 'bg-gradient-to-br from-emerald-600 to-emerald-700 text-white shadow-lg shadow-emerald-600/25'
                  : 'bg-slate-100 text-slate-500'
              )}
            >
              <div
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium',
                  currentSpeaker === 'respondent' ? 'bg-white/20' : 'bg-white'
                )}
              >
                答
              </div>
              <div className="text-left min-w-[60px]">
                <div className="font-medium text-sm">受访者</div>
                <div className="text-[10px] opacity-80">
                  {currentSpeaker === 'respondent' ? '正在说话' : '等待'}
                </div>
              </div>
              {currentSpeaker === 'respondent' && (
                <span className="relative flex h-2 w-2 ml-1">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                </span>
              )}
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400">
            <Keyboard className="h-3.5 w-3.5" />
            <span>按空格键切换</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
