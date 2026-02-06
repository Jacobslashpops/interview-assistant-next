'use client';

import { useState, useEffect } from 'react';
import { InterviewPanel } from '@/components/interview';

export default function InterviewPage({ params }: { params: Promise<{ scriptId: string }> }) {
  const [scriptId, setScriptId] = useState<string>('');

  useEffect(() => {
    params.then(p => setScriptId(p.scriptId));
  }, [params]);

  if (!scriptId) {
    return <div className="flex h-96 items-center justify-center"><p className="text-slate-500">加载中...</p></div>;
  }

  return <InterviewPanel scriptId={scriptId} />;
}
