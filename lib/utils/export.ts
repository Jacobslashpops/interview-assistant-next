import type { InterviewScript, InterviewSession, ExportFormat } from '@/types';
import { formatDuration } from './date';

export function exportToJson(script: InterviewScript, session: InterviewSession): void {
  const data = {
    script,
    session,
    exportedAt: new Date().toISOString(),
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `interview_${script.respondentInfo.name}_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportToMarkdown(script: InterviewScript, session: InterviewSession): void {
  let md = `# ${script.title}\n\n`;
  md += `## 访谈信息\n\n`;
  md += `- **受访者**: ${script.respondentInfo.name}\n`;
  md += `- **职位**: ${script.respondentInfo.role || 'N/A'}\n`;
  md += `- **公司**: ${script.respondentInfo.company || 'N/A'}\n`;
  md += `- **访谈时间**: ${new Date(session.startTime).toLocaleString('zh-CN')}\n`;
  md += `- **访谈时长**: ${formatDuration(
    session.endTime
      ? Math.floor((session.endTime - session.startTime) / 1000)
      : 0
  )}\n`;

  const answered = script.questions.filter(
    q => session.questionProgress[q.id]?.status === 'answered'
  );
  md += `- **完成度**: ${answered.length}/${script.questions.length} 个问题\n\n`;

  md += `## 访谈目标\n\n${script.objective}\n\n`;

  md += `## 问答记录\n\n`;

  script.questions.forEach((q, index) => {
    const progress = session.questionProgress[q.id];
    const status = progress?.status || 'pending';
    const statusLabel = {
      pending: '未提问',
      asked: '已提问',
      answered: '已回答',
      partial: '部分回答',
      skipped: '已跳过',
    }[status];

    md += `### ${index + 1}. ${q.text}\n\n`;
    md += `**状态**: ${statusLabel}${q.isRequired ? ' (必问)' : ''}\n\n`;

    if (progress?.interviewerNotes) {
      md += `**笔记**: ${progress.interviewerNotes}\n\n`;
    }

    const relatedTranscripts = session.transcripts.filter(
      t => progress?.relatedTranscriptIds?.includes(t.id)
    );

    if (relatedTranscripts.length > 0) {
      md += `**回答内容**:\n\n`;
      relatedTranscripts.forEach(t => {
        md += `> ${t.text}\n\n`;
      });
    }

    md += `---\n\n`;
  });

  const blob = new Blob([md], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `interview_${script.respondentInfo.name}_${new Date().toISOString().split('T')[0]}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportToTxt(script: InterviewScript, session: InterviewSession): void {
  let txt = `${script.title}\n`;
  txt += `受访者: ${script.respondentInfo.name}\n`;
  txt += `时间: ${new Date(session.startTime).toLocaleString('zh-CN')}\n`;
  txt += `\n--- 转录内容 ---\n\n`;

  session.transcripts.forEach(t => {
    const speaker = t.speaker === 'interviewer' ? '访谈者' : '受访者';
    txt += `[${new Date(t.timestamp).toLocaleTimeString('zh-CN')}] ${speaker}: ${t.text}\n`;
  });

  const blob = new Blob([txt], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `interview_${script.respondentInfo.name}_${new Date().toISOString().split('T')[0]}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportData(
  script: InterviewScript,
  session: InterviewSession,
  format: ExportFormat
): void {
  switch (format) {
    case 'json':
      exportToJson(script, session);
      break;
    case 'markdown':
      exportToMarkdown(script, session);
      break;
    case 'txt':
      exportToTxt(script, session);
      break;
  }
}
