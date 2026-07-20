export type Theme = "light" | "dark" | "system";

export type Task = {
  id: string;
  title: string;
  category: string;
  description?: string;
  icon?: string;
  color?: string;
  targetSeconds: number;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Session = {
  id: string;
  taskId: string;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  note?: string;
  manuallyEntered: boolean;
};

export type ActiveTimer = {
  taskId: string;
  sessionStartedAt: string;
  runningStartedAt: string | null;
  accumulatedSeconds: number;
  status: "running" | "paused";
};

export type AppSettings = { theme: Theme };

export type AppData = {
  version: 1;
  tasks: Task[];
  sessions: Session[];
  activeTimer: ActiveTimer | null;
  settings: AppSettings;
};

export type View = "dashboard" | "history" | "archived" | "settings";
