import Dexie, { type Table } from 'dexie';
import type { InterviewScript, InterviewSession } from '@/types';

class InterviewDatabase extends Dexie {
  scripts!: Table<InterviewScript, string>;
  sessions!: Table<InterviewSession, string>;

  constructor() {
    super('InterviewAssistantDB');
    this.version(1).stores({
      scripts: 'id, title, createdAt, updatedAt',
      sessions: 'id, scriptId, startTime, status',
    });
  }
}

export const db = new InterviewDatabase();
