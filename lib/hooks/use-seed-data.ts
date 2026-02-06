'use client';

import { useEffect, useRef } from 'react';
import { scriptRepository } from '@/lib/db/repositories';

const sampleScripts = [
  {
    title: '用户体验调研访谈',
    objective: '了解用户对产品的使用体验，发现痛点和改进机会',
    respondentName: '张小明',
    respondentRole: '产品经理',
    respondentCompany: '某科技公司',
    questionsText: `请简单介绍一下你目前负责的产品和主要工作内容【必问】
你在使用类似产品时遇到过什么痛点？【必问】
如果可以改进产品的一个功能，你最希望是什么？
你日常工作中最常使用的三个工具是什么？`,
  },
  {
    title: '离职面谈',
    objective: '了解员工离职的真实原因，收集改进建议',
    respondentName: '李华',
    respondentRole: '软件工程师',
    respondentCompany: '某互联网公司',
    questionsText: `是什么原因促使你做出离职的决定？【必问】
在你看来，公司哪些方面做得比较好？
如果有机会，什么情况下你会考虑留下来？
你对公司的管理制度有什么建议？【必问】`,
  },
];

export function useSeedData() {
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    const init = async () => {
      // 先检查是否有数据
      const scripts = await scriptRepository.getAll();

      // 如果没有数据，创建示例
      if (scripts.length === 0) {
        for (const script of sampleScripts) {
          await scriptRepository.create(script);
        }
      }
    };

    init();
  }, []);
}
