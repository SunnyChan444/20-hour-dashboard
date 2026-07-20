"use client";

import { useEffect, useMemo, useState } from "react";
import { emptyData, loadData, saveData } from "@/lib/storage";
import { secondsForTimer } from "@/lib/time";
import type { ActiveTimer, AppData, Session, Task, Theme } from "@/types";

const id = () => crypto.randomUUID();

export function useDashboard() {
  const [data, setData] = useState<AppData | null>(() => typeof window === "undefined" ? null : loadData());
  const [now, setNow] = useState(0);
  useEffect(() => { const interval = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(interval); }, []);
  useEffect(() => { if (data) saveData(data); }, [data]);
  useEffect(() => {
    if (!data) return;
    const active = data.activeTimer;
    const root = document.documentElement;
    root.dataset.theme = data.settings.theme;
    return () => { if (active) root.dataset.theme = "system"; };
  }, [data]);

  const timerSeconds = useMemo(() => secondsForTimer(data?.activeTimer ?? null, now), [data?.activeTimer, now]);
  const update = (fn: (current: AppData) => AppData) => setData((current) => current ? fn(current) : current);
  const stopActive = (current: AppData): AppData => {
    const active = current.activeTimer;
    if (!active) return current;
    const durationSeconds = secondsForTimer(active);
    if (!durationSeconds) return { ...current, activeTimer: null };
    const endedAt = new Date().toISOString();
    const session: Session = { id: id(), taskId: active.taskId, startedAt: active.sessionStartedAt, endedAt, durationSeconds, manuallyEntered: false };
    return { ...current, sessions: [...current.sessions, session], activeTimer: null };
  };
  const start = (taskId: string) => {
    const switched = !!data?.activeTimer && data.activeTimer.taskId !== taskId;
    update((current) => {
      let next = current;
      if (current.activeTimer && current.activeTimer.taskId !== taskId) next = stopActive(current);
      if (next.activeTimer?.taskId === taskId) return next;
      const timestamp = new Date().toISOString();
      const activeTimer: ActiveTimer = { taskId, sessionStartedAt: timestamp, runningStartedAt: timestamp, accumulatedSeconds: 0, status: "running" };
      return { ...next, activeTimer };
    });
    return switched;
  };
  const pause = () => update((current) => current.activeTimer ? { ...current, activeTimer: { ...current.activeTimer, accumulatedSeconds: secondsForTimer(current.activeTimer), runningStartedAt: null, status: "paused" } } : current);
  const resume = () => update((current) => current.activeTimer ? { ...current, activeTimer: { ...current.activeTimer, runningStartedAt: new Date().toISOString(), status: "running" } } : current);
  const stop = () => update(stopActive);
  const saveTask = (draft: Omit<Task, "id" | "archived" | "createdAt" | "updatedAt">, taskId?: string) => update((current) => {
    const stamp = new Date().toISOString();
    if (taskId) return { ...current, tasks: current.tasks.map((task) => task.id === taskId ? { ...task, ...draft, updatedAt: stamp } : task) };
    return { ...current, tasks: [...current.tasks, { ...draft, id: id(), archived: false, createdAt: stamp, updatedAt: stamp }] };
  });
  const setArchived = (taskId: string, archived: boolean) => update((current) => ({ ...current, tasks: current.tasks.map((task) => task.id === taskId ? { ...task, archived, updatedAt: new Date().toISOString() } : task) }));
  const removeTask = (taskId: string) => update((current) => ({ ...current, tasks: current.tasks.filter((task) => task.id !== taskId), sessions: current.sessions.filter((session) => session.taskId !== taskId) }));
  const saveSession = (session: Omit<Session, "id">, sessionId?: string) => update((current) => ({ ...current, sessions: sessionId ? current.sessions.map((item) => item.id === sessionId ? { ...session, id: sessionId } : item) : [...current.sessions, { ...session, id: id() }] }));
  const removeSession = (sessionId: string) => update((current) => ({ ...current, sessions: current.sessions.filter((session) => session.id !== sessionId) }));
  const setTheme = (theme: Theme) => update((current) => ({ ...current, settings: { theme } }));
  const defeatMonster = (level: number) => {
    let defeated = false;
    update((current) => {
      if (!Number.isInteger(level) || level < 1 || level > 10 || current.game.defeatedLevels.includes(level)) return current;
      const earnedPoints = Math.floor(current.sessions.reduce((sum, session) => sum + session.durationSeconds, 0) / 3600);
      const spentPoints = current.game.defeatedLevels.reduce((sum, defeatedLevel) => sum + defeatedLevel, 0);
      if (earnedPoints - spentPoints < level) return current;
      defeated = true;
      return { ...current, game: { defeatedLevels: [...current.game.defeatedLevels, level] } };
    });
    return defeated;
  };
  const replace = (replacement: AppData) => setData(replacement);
  const reset = () => setData(emptyData());

  return { data, timerSeconds, start, pause, resume, stop, saveTask, setArchived, removeTask, removeSession, saveSession, setTheme, defeatMonster, replace, reset };
}
