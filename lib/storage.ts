import type { AppData, Session, Task } from "../types/index.js";

export const STORAGE_KEY = "twenty-hour-dashboard-v1";
const uid = () => crypto.randomUUID();

const seedTasks = (): Task[] => ["IELTS Speaking", "Job Search", "CMED", "Advanced Epidemiology", "Advanced Statistics"].map((title, index) => ({
  id: uid(), title, category: index === 1 ? "Career" : "Study", targetSeconds: 72000, archived: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
}));

export const emptyData = (): AppData => ({ version: 1, tasks: seedTasks(), sessions: [], activeTimer: null, settings: { theme: "system" }, game: { defeatedLevels: [] } });

const isTask = (value: unknown): value is Task => {
  const task = value as Partial<Task>;
  return !!task && typeof task.id === "string" && typeof task.title === "string" && typeof task.targetSeconds === "number" && task.targetSeconds > 0 && typeof task.archived === "boolean";
};
const isSession = (value: unknown): value is Session => {
  const session = value as Partial<Session>;
  return !!session && typeof session.id === "string" && typeof session.taskId === "string" && typeof session.startedAt === "string" && typeof session.endedAt === "string" && typeof session.durationSeconds === "number" && session.durationSeconds >= 0 && typeof session.manuallyEntered === "boolean";
};

export const validateImport = (value: unknown): AppData | null => {
  if (!value || typeof value !== "object") return null;
  const data = value as Partial<AppData>;
  if (data.version !== 1 || !Array.isArray(data.tasks) || !Array.isArray(data.sessions) || !data.tasks.every(isTask) || !data.sessions.every(isSession)) return null;
  const taskIds = new Set(data.tasks.map((task) => task.id));
  const sessionIds = new Set(data.sessions.map((session) => session.id));
  if (taskIds.size !== data.tasks.length || sessionIds.size !== data.sessions.length || data.sessions.some((session) => !taskIds.has(session.taskId))) return null;
  const active = data.activeTimer;
  if (active && (!taskIds.has(active.taskId) || !["running", "paused"].includes(active.status) || typeof active.accumulatedSeconds !== "number")) return null;
  const defeatedLevels = data.game?.defeatedLevels;
  const game = Array.isArray(defeatedLevels) && defeatedLevels.every((level) => Number.isInteger(level) && level >= 1 && level <= 10) && new Set(defeatedLevels).size === defeatedLevels.length ? { defeatedLevels } : { defeatedLevels: [] };
  return { version: 1, tasks: data.tasks, sessions: data.sessions, activeTimer: active ?? null, settings: data.settings?.theme ? data.settings : { theme: "system" }, game };
};

export const loadData = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? validateImport(JSON.parse(saved)) ?? emptyData() : emptyData();
  } catch { return emptyData(); }
};

export const saveData = (data: AppData) => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
