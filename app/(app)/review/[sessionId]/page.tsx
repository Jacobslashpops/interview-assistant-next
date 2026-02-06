'use client';

import { useState, useEffect } from 'react';
import { ExportPanel } from '@/components/export';

export default function ReviewPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const [sessionId, setSessionId] = useState<string>('');

  useEffect(() => {
    params.then(p => setSessionId(p.sessionId));
  }, [params]);

  if (!sessionId) {
    return <div className="flex h-96 items-center justify-center"><p className="text-slate-500">加载中...</p></div>;
  }

  return <ExportPanel sessionId={sessionId} />;
}
