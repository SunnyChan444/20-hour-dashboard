export type Theme = "light" | "dark" | "system";
export type WorldQuality = "standard" | "performance";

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

export type AppSettings = { theme: Theme; worldQuality: WorldQuality };

export type GameState = {
  defeatedLevels: number[];
};

export type JourneyTheme = "forest" | "kingdom" | "mountain" | "coastal" | "academic" | "career";
export type JourneyMilestoneStatus = "completed" | "current" | "locked";
export type JourneyLocationType = "village" | "academy" | "tower" | "castle" | "bridge" | "mountain" | "harbour" | "arena" | "city" | "camp";
export type Journey = { id: string; title: string; description?: string; theme: JourneyTheme; createdAt: string; updatedAt: string; };
export type JourneyMilestone = { id: string; journeyId: string; title: string; description?: string; targetDate?: string; completedAt?: string; order: number; locationType: JourneyLocationType; reward?: string; notes?: string; linkedTaskIds: string[]; };
export type JourneyState = { journeys: Journey[]; milestones: JourneyMilestone[]; };

export type AppData = {
  version: 1;
  tasks: Task[];
  sessions: Session[];
  activeTimer: ActiveTimer | null;
  settings: AppSettings;
  game: GameState;
  journey: JourneyState;
};

export type View = "dashboard" | "history" | "game" | "journey" | "archived" | "settings";
