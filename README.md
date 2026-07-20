# 20 Hour Dashboard

A calm personal focus dashboard built around a simple belief: many long-postponed goals only need 20 hours of deliberate effort.

## What it does

- Tracks cumulative, per-goal focused time with one active timer at a time.
- Persists running and paused sessions using absolute timestamps, so time remains accurate after refreshes, tab switches, and browser restarts.
- Provides editable session history, manual entries, task archiving, export/import, and light, dark, or system appearance.
- Seeds the dashboard with the requested five goals on first launch.

## Technology

React, TypeScript, Next.js App Router, Tailwind’s CSS import layer, and browser localStorage. There is no backend, account, database, or API key.

## Run locally

```bash
pnpm install
pnpm run dev
```

Then open the local address printed by the development server. To verify the project:

```bash
pnpm run typecheck
pnpm run lint
pnpm test
pnpm run build
```

## Data and backups

All information is stored under the versioned `twenty-hour-dashboard-v1` key in the current browser’s localStorage. Use **Settings → Export data** to download a JSON backup. The matching **Import data** option checks the JSON structure, duplicate IDs, and session task references before offering to replace existing data.

## Current limitations

Data is stored only in the current browser and is not automatically synchronized across devices. This first version intentionally supports one active timer, no accounts, no notifications, and no calendar or PWA integration.

## Future directions

The data model leaves room for user accounts, Supabase synchronization, recurring goals, tags, Pomodoro mode, notifications, simultaneous timers, monthly analytics, calendar integration, and installable PWA support.
