import assert from "node:assert/strict";
import test from "node:test";
import { validateImport } from "../lib/storage.js";
import { formatDuration, secondsForTimer, taskProgress } from "../lib/time.js";
import type { ActiveTimer, Session, Task } from "../types/index.js";

const task: Task = { id: "task-1", title: "Test", category: "Study", targetSeconds: 7200, archived: false, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" };

test("formats durations for summaries and live timers", () => {
  assert.equal(formatDuration(45 * 60), "45m");
  assert.equal(formatDuration(2 * 3600 + 15 * 60), "2h 15m");
  assert.equal(formatDuration(5078, false), "01:24:38");
});

test("calculates a persisted running timer from absolute time", () => {
  const timer: ActiveTimer = { taskId: "task-1", sessionStartedAt: "2026-01-01T09:00:00.000Z", runningStartedAt: "2026-01-01T10:00:00.000Z", accumulatedSeconds: 1800, status: "running" };
  assert.equal(secondsForTimer(timer, Date.parse("2026-01-01T10:15:30.000Z")), 2730);
});

test("keeps completed time derived from sessions and clamps remaining time", () => {
  const sessions: Session[] = [{ id: "s1", taskId: task.id, startedAt: "2026-01-01T23:30:00.000Z", endedAt: "2026-01-02T01:30:00.000Z", durationSeconds: 7200, manuallyEntered: false }, { id: "s2", taskId: task.id, startedAt: "2026-01-02T10:00:00.000Z", endedAt: "2026-01-02T10:30:00.000Z", durationSeconds: 1800, manuallyEntered: true }];
  const progress = taskProgress(task, sessions);
  assert.equal(progress.completed, 9000);
  assert.equal(progress.remaining, 0);
  assert.equal(progress.overtime, 1800);
  assert.equal(progress.percent, 100);
  assert.equal(taskProgress(task, sessions.filter((session) => session.id !== "s2")).completed, 7200);
});

test("rejects malformed imports, duplicate ids, and orphaned sessions", () => {
  const valid = { version: 1, tasks: [task], sessions: [], activeTimer: null, settings: { theme: "system" } };
  const migrated = validateImport(valid);
  assert.ok(migrated);
  assert.equal(migrated.settings.worldQuality, "standard");
  assert.equal(migrated.journey.journeys.length, 1);
  assert.equal(migrated.journey.milestones.length, 9);
  assert.equal(validateImport({ ...valid, tasks: [task, task] }), null);
  assert.equal(validateImport({ ...valid, sessions: [{ id: "s", taskId: "missing", startedAt: "2026-01-01T00:00:00.000Z", endedAt: "2026-01-01T01:00:00.000Z", durationSeconds: 3600, manuallyEntered: true }] }), null);
});
