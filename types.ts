export type ChatMessage = {
  role: 'user' | 'model';
  content: string;
};

export enum ModelStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  READY = 'READY',
  GENERATING = 'GENERATING',
  ERROR = 'ERROR',
}

export type ProgressUpdate = {
  status: string;
  file: string;
  progress: number;
  loaded: number;
  total: number;
};