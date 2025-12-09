/* eslint-disable @typescript-eslint/no-explicit-any */
export type Status = 'todo' | 'in_progress' | 'review' | 'done';
export type Priority = 'low' | 'medium' | 'high';

export interface Project {
  id: string;
  name: string;
  phases: string[];
  createdAt: any;
}

export interface Task {
  [x: string]: any;
  id: string;
  projectId: string;
  title: string;
  // ... resto dos campos
}