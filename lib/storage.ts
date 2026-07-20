import type { AppData, Journey, JourneyMilestone, JourneyState, Session, Task } from "../types/index.js";

export const STORAGE_KEY = "twenty-hour-dashboard-v1";
const uid = () => crypto.randomUUID();

const seedTasks = (): Task[] => ["IELTS Speaking", "Job Search", "CMED", "Advanced Epidemiology", "Advanced Statistics"].map((title, index) => ({
  id: uid(), title, category: index === 1 ? "Career" : "Study", targetSeconds: 72000, archived: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
}));

const seedJourney = (): JourneyState => {
  const stamp = new Date().toISOString(); const journeyId = uid();
  const checkpoints: Array<[string, string, JourneyMilestone["locationType"], string]> = [
    ["Final exam", "Close the first chapter with care and confidence.", "academy", "Exam notes collected"],
    ["Capstone oral examination", "Share the work you have built and the thinking behind it.", "tower", "Scholar's crest"],
    ["CUHK onboarding", "Step into your next academic home.", "village", "Welcome lantern"],
    ["Begin Master of Finance", "Open the next chapter of your professional path.", "castle", "New class unlocked"],
    ["Complete valuation foundations", "Build the language of financial analysis.", "bridge", "Valuation toolkit"],
    ["Build a financial model", "Turn assumptions into a clear, working story.", "camp", "Model maker badge"],
    ["Submit targeted finance applications", "Send focused applications to the right opportunities.", "harbour", "Opportunity map"],
    ["Secure a finance interview", "Reach the city gates and make your case.", "city", "Interview pass"],
    ["Receive a finance offer", "Claim the future you prepared for.", "arena", "Career chapter cleared"],
  ];
  return { journeys: [{ id: journeyId, title: "From MPH to Finance", description: "A personal roadmap from final exams to a finance career.", theme: "career", createdAt: stamp, updatedAt: stamp }], milestones: checkpoints.map(([title, description, locationType, reward], index) => ({ id: uid(), journeyId, title, description, order: index + 1, locationType, reward, linkedTaskIds: [] })) };
};

export const emptyData = (): AppData => ({ version: 1, tasks: seedTasks(), sessions: [], activeTimer: null, settings: { theme: "system", worldQuality: "standard" }, game: { defeatedLevels: [] }, journey: seedJourney() });

const isTask = (value: unknown): value is Task => {
  const task = value as Partial<Task>;
  return !!task && typeof task.id === "string" && typeof task.title === "string" && typeof task.targetSeconds === "number" && task.targetSeconds > 0 && typeof task.archived === "boolean";
};
const isSession = (value: unknown): value is Session => {
  const session = value as Partial<Session>;
  return !!session && typeof session.id === "string" && typeof session.taskId === "string" && typeof session.startedAt === "string" && typeof session.endedAt === "string" && typeof session.durationSeconds === "number" && session.durationSeconds >= 0 && typeof session.manuallyEntered === "boolean";
};
const journeyThemes = ["forest", "kingdom", "mountain", "coastal", "academic", "career"];
const locationTypes = ["village", "academy", "tower", "castle", "bridge", "mountain", "harbour", "arena", "city", "camp"];
const isJourney = (value: unknown): value is Journey => { const journey = value as Partial<Journey>; return !!journey && typeof journey.id === "string" && typeof journey.title === "string" && journeyThemes.includes(String(journey.theme)) && typeof journey.createdAt === "string" && typeof journey.updatedAt === "string"; };
const isMilestone = (value: unknown): value is JourneyMilestone => { const milestone = value as Partial<JourneyMilestone>; return !!milestone && typeof milestone.id === "string" && typeof milestone.journeyId === "string" && typeof milestone.title === "string" && Number.isInteger(milestone.order) && (milestone.order ?? 0) > 0 && locationTypes.includes(String(milestone.locationType)) && Array.isArray(milestone.linkedTaskIds) && milestone.linkedTaskIds.every((id) => typeof id === "string"); };
const journeyState = (value: unknown): JourneyState => {
  const state = value as Partial<JourneyState>;
  if (!state || !Array.isArray(state.journeys) || !Array.isArray(state.milestones) || !state.journeys.every(isJourney) || !state.milestones.every(isMilestone)) return seedJourney();
  const journeyIds = new Set(state.journeys.map((journey) => journey.id)); const milestoneIds = new Set(state.milestones.map((milestone) => milestone.id));
  if (journeyIds.size !== state.journeys.length || milestoneIds.size !== state.milestones.length || state.milestones.some((milestone) => !journeyIds.has(milestone.journeyId))) return seedJourney();
  return { journeys: state.journeys, milestones: state.milestones };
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
  const settings = { theme: data.settings?.theme ?? "system", worldQuality: data.settings?.worldQuality === "performance" ? "performance" : "standard" } as AppData["settings"];
  return { version: 1, tasks: data.tasks, sessions: data.sessions, activeTimer: active ?? null, settings, game, journey: journeyState(data.journey) };
};

export const loadData = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? validateImport(JSON.parse(saved)) ?? emptyData() : emptyData();
  } catch { return emptyData(); }
};

export const saveData = (data: AppData) => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
