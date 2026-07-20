"use client";

import { useEffect, useMemo, useState } from "react";
import { emptyData, loadData, saveData } from "@/lib/storage";
import { secondsForTimer } from "@/lib/time";
import type { ActiveTimer, AppData, Journey, JourneyMilestone, Session, Task, Theme, WorldQuality } from "@/types";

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
  const setTheme = (theme: Theme) => update((current) => ({ ...current, settings: { ...current.settings, theme } }));
  const setWorldQuality = (worldQuality: WorldQuality) => update((current) => ({ ...current, settings: { ...current.settings, worldQuality } }));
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
  const saveJourney = (draft: Omit<Journey, "id" | "createdAt" | "updatedAt">, journeyId?: string) => update((current) => {
    const stamp = new Date().toISOString();
    if (journeyId) return { ...current, journey: { ...current.journey, journeys: current.journey.journeys.map((journey) => journey.id === journeyId ? { ...journey, ...draft, updatedAt: stamp } : journey) } };
    return { ...current, journey: { ...current.journey, journeys: [...current.journey.journeys, { ...draft, id: id(), createdAt: stamp, updatedAt: stamp }] } };
  });
  const removeJourney = (journeyId: string) => update((current) => ({ ...current, journey: { journeys: current.journey.journeys.filter((journey) => journey.id !== journeyId), milestones: current.journey.milestones.filter((milestone) => milestone.journeyId !== journeyId) } }));
  const saveMilestone = (draft: Omit<JourneyMilestone, "id" | "completedAt">, milestoneId?: string) => update((current) => {
    if (milestoneId) return { ...current, journey: { ...current.journey, milestones: current.journey.milestones.map((milestone) => milestone.id === milestoneId ? { ...milestone, ...draft } : milestone) } };
    return { ...current, journey: { ...current.journey, milestones: [...current.journey.milestones, { ...draft, id: id() }] } };
  });
  const removeMilestone = (milestoneId: string) => update((current) => ({ ...current, journey: { ...current.journey, milestones: current.journey.milestones.filter((milestone) => milestone.id !== milestoneId) } }));
  const completeMilestone = (milestoneId: string) => {
    let completed = false;
    update((current) => {
      const milestone = current.journey.milestones.find((item) => item.id === milestoneId);
      if (!milestone || milestone.completedAt) return current;
      const currentMilestone = current.journey.milestones.filter((item) => item.journeyId === milestone.journeyId).sort((a, b) => a.order - b.order).find((item) => !item.completedAt);
      if (currentMilestone?.id !== milestoneId) return current;
      completed = true;
      return { ...current, journey: { ...current.journey, milestones: current.journey.milestones.map((item) => item.id === milestoneId ? { ...item, completedAt: new Date().toISOString() } : item) } };
    });
    return completed;
  };
  const undoLatestMilestone = (journeyId: string) => {
    let undone = false;
    update((current) => {
      const latest = current.journey.milestones.filter((item) => item.journeyId === journeyId && item.completedAt).sort((a, b) => Date.parse(b.completedAt ?? "") - Date.parse(a.completedAt ?? ""))[0];
      if (!latest) return current;
      undone = true;
      return { ...current, journey: { ...current.journey, milestones: current.journey.milestones.map((item) => item.id === latest.id ? { ...item, completedAt: undefined } : item) } };
    });
    return undone;
  };
  const replace = (replacement: AppData) => setData(replacement);
  const reset = () => setData(emptyData());

  return { data, timerSeconds, start, pause, resume, stop, saveTask, setArchived, removeTask, removeSession, saveSession, setTheme, setWorldQuality, defeatMonster, saveJourney, removeJourney, saveMilestone, removeMilestone, completeMilestone, undoLatestMilestone, replace, reset };
}
