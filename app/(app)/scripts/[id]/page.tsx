'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation'; // 注意：客户端组件使用 useParams
import { ScriptDetail } from '@/components/script/ScriptDetail';
import type { InterviewScript } from '@/types';

export default function ScriptDetailPage() {
  const params = useParams();
  const scriptId = params.id as string;
  const [script, setScript] = useState<InterviewScript | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadScript = async () => {
      // 动态导入避免服务端渲染问题
      const { scriptRepository } = await import('@/lib/db/repositories');
      const s = await scriptRepository.getById(scriptId);
      setScript(s);
      setLoading(false);
    };

    if (scriptId) {
      loadScript();
    }
  }, [scriptId]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-slate-500">加载中...</p>
      </div>
    );
  }

  if (!script) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 mb-4">脚本不存在</p>
          <button
            onClick={() => (window.location.href = '/')}
            className="text-violet-600 hover:underline"
          >
            返回列表
          </button>
        </div>
      </div>
    );
  }

  return <ScriptDetail script={script} />;
}
