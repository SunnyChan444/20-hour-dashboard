import type { ActiveTimer, Session, Task } from "../types/index.js";

export const secondsForTimer = (timer: ActiveTimer | null, now = Date.now()) => {
  if (!timer) return 0;
  const live = timer.runningStartedAt
    ? Math.max(0, Math.floor((now - new Date(timer.runningStartedAt).getTime()) / 1000))
    : 0;
  return timer.accumulatedSeconds + live;
};

export const formatDuration = (seconds: number, compact = true) => {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (!compact) return [hours, mins, secs].map((value) => String(value).padStart(2, "0")).join(":");
  if (hours) return mins ? `${hours}h ${mins}m` : `${hours}h`;
  return `${mins}m`;
};

export const totalForTask = (sessions: Session[], taskId: string) =>
  sessions.filter((session) => session.taskId === taskId).reduce((sum, session) => sum + session.durationSeconds, 0);

export const taskProgress = (task: Task, sessions: Session[]) => {
  const completed = totalForTask(sessions, task.id);
  return { completed, remaining: Math.max(0, task.targetSeconds - completed), overtime: Math.max(0, completed - task.targetSeconds), percent: Math.min(100, (completed / task.targetSeconds) * 100) };
};

export const dayKey = (date: Date | string) => new Intl.DateTimeFormat("en-CA").format(new Date(date));

export const startOfDay = (date = new Date()) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const recentDays = (count = 7) => Array.from({ length: count }, (_, index) => {
  const date = startOfDay();
  date.setDate(date.getDate() - (count - 1 - index));
  return date;
});
