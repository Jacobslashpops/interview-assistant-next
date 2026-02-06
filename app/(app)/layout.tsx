'use client';

import { useEffect } from 'react';
import { AppHeader, MobileNavigation } from '@/components/layout';
import { useAIStore } from '@/lib/stores/ai-store';
import { useSeedData } from '@/lib/hooks/use-seed-data';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { initializeAIService } = useAIStore();

  // 初始化 AI 服务
  useEffect(() => {
    initializeAIService();
  }, [initializeAIService]);

  // 加载示例数据
  useSeedData();

  return (
    <div className="min-h-screen bg-slate-50 pb-16 lg:pb-0">
      <AppHeader />
      <main className="container mx-auto px-4 py-6">{children}</main>
      <MobileNavigation />
    </div>
  );
}
