"use client";

import type { GameState, Session } from "@/types";
import { formatDuration } from "@/lib/time";

const monsters = [
  ["Moss Slime", "🟢"], ["Cave Goblin", "👺"], ["Moon Wolf", "🐺"], ["Stone Ogre", "🪨"], ["Mist Wraith", "👻"],
  ["Ember Wyrm", "🐉"], ["Iron Golem", "🤖"], ["Storm Hydra", "🐲"], ["Night Dragon", "🐉"], ["The Hour Eater", "👹"],
] as const;

type Props = { sessions: Session[]; game: GameState; onDefeat: (level: number) => boolean; onNotice: (message: string) => void; };
export function GameView({ sessions, game, onDefeat, onNotice }: Props) {
  const totalSeconds = sessions.reduce((sum, session) => sum + session.durationSeconds, 0);
  const earnedPoints = Math.floor(totalSeconds / 3600);
  const spentPoints = game.defeatedLevels.reduce((sum, level) => sum + level, 0);
  const availablePoints = Math.max(0, earnedPoints - spentPoints);
  const complete = game.defeatedLevels.length === monsters.length;
  return <section className="content-page game-page"><div className="game-hero"><div><p className="eyebrow">Focus expedition · Chapter I</p><h1>Turn study time<br/>into <em>victory.</em></h1><p>Every full hour you save in your focus history earns one attack point. Spend points to defeat monsters — a LV 4 monster needs 4 attack points.</p></div><div className="attack-points"><span>⚔</span><strong>{availablePoints}</strong><small>attack points</small></div></div><section className="game-stats"><div><span>Tracked focus</span><strong>{formatDuration(totalSeconds)}</strong></div><div><span>Monsters defeated</span><strong>{game.defeatedLevels.length} / 10</strong></div><div><span>Points spent</span><strong>{spentPoints}</strong></div></section>{complete ? <section className="chapter-reward panel"><span>🏆</span><div><p className="eyebrow">Chapter I cleared</p><h2>Guardian of the twenty hours</h2><p>You defeated every monster in the Focus Frontier. Your next chapter awaits.</p></div></section> : <section className="game-intro"><div><p className="eyebrow">The Focus Frontier</p><h2>Choose your next battle</h2></div><span className="muted">Saving a session unlocks attack points</span></section>}<div className="monster-grid">{monsters.map(([name, icon], index) => { const level = index + 1; const defeated = game.defeatedLevels.includes(level); const canFight = availablePoints >= level; return <article className={`monster-card ${defeated ? "defeated" : ""}`} key={level}><div className="monster-top"><span className="level">LV {level}</span><span className="monster-icon">{defeated ? "✓" : icon}</span></div><h3>{defeated ? "Defeated" : name}</h3><p>{defeated ? "This path is safe." : `Requires ${level} attack ${level === 1 ? "point" : "points"}`}</p><button className="battle-button" disabled={defeated || !canFight} onClick={() => { if (onDefeat(level)) onNotice(`Victory! You defeated the LV ${level} ${name}.`); }} aria-label={`Defeat level ${level} ${name}`}>{defeated ? "Victory claimed" : canFight ? `Attack · ${level} ⚔` : `Need ${level} ⚔`}</button></article>; })}</div></section>;
}
