"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { GameState, Session } from "@/types";
import { formatDuration } from "@/lib/time";

type Monster = { name: string; kind: string; colour: string; terrain: string; line: string };
const monsters: Monster[] = [
  { name: "Moss Slime", kind: "slime", colour: "#72b96d", terrain: "meadow", line: "A soft tremor moves through the grass." },
  { name: "Cave Goblin", kind: "goblin", colour: "#8da85a", terrain: "cave", line: "A small blade catches the torchlight." },
  { name: "Moon Wolf", kind: "wolf", colour: "#8fa8cb", terrain: "moon", line: "A howl echoes across the silver path." },
  { name: "Stone Ogre", kind: "ogre", colour: "#9f8a73", terrain: "cave", line: "Heavy footsteps shake the old stones." },
  { name: "Mist Wraith", kind: "wraith", colour: "#a78cc4", terrain: "mist", line: "The fog gathers into a watchful shape." },
  { name: "Ember Wyrm", kind: "wyrm", colour: "#d77b5a", terrain: "ember", line: "Heat rolls over the scorched trail." },
  { name: "Iron Golem", kind: "golem", colour: "#7f95a1", terrain: "ruins", line: "Ancient gears wake beneath the ruin." },
  { name: "Storm Hydra", kind: "hydra", colour: "#718bc7", terrain: "storm", line: "Three shadows rise under a violet sky." },
  { name: "Night Dragon", kind: "dragon", colour: "#7d6db6", terrain: "night", line: "Wings cover the last light of the valley." },
  { name: "The Hour Eater", kind: "boss", colour: "#bf6371", terrain: "eclipse", line: "The final bell rings from beyond the gate." },
];

type Props = { sessions: Session[]; game: GameState; onDefeat: (level: number) => boolean; onNotice: (message: string) => void; };

function PixelSoldier() {
  return <div className="pixel-sprite soldier-sprite" aria-label="A travelling knight" role="img"><span className="soldier-cape"/><span className="soldier-head"/><span className="soldier-helmet"/><span className="soldier-body"/><span className="soldier-arm"/><span className="soldier-sword"/><span className="soldier-leg left"/><span className="soldier-leg right"/></div>;
}
function PixelMonster({ kind, defeated }: { kind: string; defeated: boolean }) {
  return <div className={`pixel-sprite monster-sprite monster-${kind} ${defeated ? "sprite-defeated" : ""}`} aria-label={defeated ? "Defeated monster" : "Monster"} role="img"><span className="monster-body"/><span className="monster-head"/><span className="monster-eye one"/><span className="monster-eye two"/><span className="monster-horn one"/><span className="monster-horn two"/><span className="monster-wing one"/><span className="monster-wing two"/><span className="monster-tail"/></div>;
}

export function GameView({ sessions, game, onDefeat, onNotice }: Props) {
  const totalSeconds = sessions.reduce((sum, session) => sum + session.durationSeconds, 0);
  const earnedPoints = Math.floor(totalSeconds / 3600);
  const spentPoints = game.defeatedLevels.reduce((sum, level) => sum + level, 0);
  const availablePoints = Math.max(0, earnedPoints - spentPoints);
  const firstOpenLevel = monsters.findIndex((_, index) => !game.defeatedLevels.includes(index + 1)) + 1;
  const [selectedLevel, setSelectedLevel] = useState(firstOpenLevel || monsters.length);
  const [victory, setVictory] = useState(false);
  const selected = monsters[selectedLevel - 1];
  const defeated = game.defeatedLevels.includes(selectedLevel);
  const canFight = !defeated && availablePoints >= selectedLevel;
  const complete = game.defeatedLevels.length === monsters.length;
  useEffect(() => { if (!victory) return; const timer = window.setTimeout(() => setVictory(false), 900); return () => window.clearTimeout(timer); }, [victory]);
  const sceneStyle = useMemo(() => ({ "--monster-colour": selected.colour } as CSSProperties), [selected.colour]);
  const fight = () => {
    if (!onDefeat(selectedLevel)) return;
    setVictory(true);
    onNotice(`Victory! The LV ${selectedLevel} ${selected.name} was defeated.`);
  };

  return <section className="content-page game-page">
    <header className="rpg-titlebar"><div><p>FOCUS FRONTIER · CHAPTER I</p><h1>Twenty hours,<br/><em>one brave journey.</em></h1></div><div className="rpg-points"><span>ATTACK</span><strong>{availablePoints}</strong><small>points ready</small></div></header>
    <section className={`battle-scene terrain-${selected.terrain} ${victory ? "victory" : ""}`} style={sceneStyle} aria-label={`Battle scene: Level ${selectedLevel}, ${selected.name}`}>
      <div className="scene-sky"><i/><i/><i/></div><div className="scene-mountains"/><div className="scene-ground"/>
      <div className="battle-status hero-status"><span>TRAVELLER</span><strong>FOCUS KNIGHT</strong><div className="pixel-health"><i style={{ width: "100%" }}/></div><small>HP 20 / 20</small></div>
      <div className="battle-status monster-status"><span>LV {selectedLevel} · {defeated ? "CLEARED" : "ENCOUNTER"}</span><strong>{selected.name}</strong><div className="pixel-health enemy-health"><i style={{ width: defeated ? "0%" : "100%" }}/></div><small>{defeated ? "HP 0 / 0" : `HP ${selectedLevel * 10} / ${selectedLevel * 10}`}</small></div>
      <div className="sprite-position hero-position"><PixelSoldier/></div><div className="sprite-position monster-position"><PixelMonster kind={selected.kind} defeated={defeated}/></div><div className="sword-slash" aria-hidden="true">✦</div>
      <div className="battle-caption"><b>{defeated ? "The path is clear." : selected.line}</b><span>{defeated ? "Choose another marker on the journey map." : `Defeat this foe with ${selectedLevel} attack ${selectedLevel === 1 ? "point" : "points"}.`}</span></div>
    </section>
    <section className="rpg-command panel"><div className="command-copy"><p className="eyebrow">Battle command</p><h2>{defeated ? "Victory recorded" : canFight ? "Your sword is ready" : "Keep training"}</h2><p>{defeated ? "This monster cannot return." : canFight ? "Spend your earned focus points to strike now." : `You need ${selectedLevel - availablePoints} more ${selectedLevel - availablePoints === 1 ? "point" : "points"}. Finish and save a focus session to earn them.`}</p></div><button className="rpg-attack" disabled={!canFight} onClick={fight}>{canFight ? <><span>⚔</span> ATTACK · {selectedLevel} AP</> : defeated ? "✓ VICTORY" : `NEED ${selectedLevel} AP`}</button></section>
    {complete && <section className="chapter-reward panel"><span>♛</span><div><p className="eyebrow">Chapter I cleared</p><h2>Guardian of the twenty hours</h2><p>You crossed every path in the Focus Frontier. The next chapter is yours to unlock.</p></div></section>}
    <section className="journey-head"><div><p className="eyebrow">Journey map</p><h2>Choose a battle marker</h2></div><span>{game.defeatedLevels.length} / 10 monsters defeated</span></section>
    <ol className="journey-map">{monsters.map((monster, index) => { const level = index + 1; const isDefeated = game.defeatedLevels.includes(level); const selectedMarker = level === selectedLevel; const unlocked = isDefeated || level === firstOpenLevel || availablePoints >= level; return <li key={level}><button className={`journey-marker ${selectedMarker ? "selected" : ""} ${isDefeated ? "cleared" : ""}`} onClick={() => setSelectedLevel(level)} aria-current={selectedMarker ? "step" : undefined}><span className="marker-number">{isDefeated ? "✓" : level}</span><span><b>LV {level}</b><small>{monster.name}</small></span></button>{level < monsters.length && <i className="map-path" aria-hidden="true"/>}{!unlocked && <em>locked</em>}</li>; })}</ol>
    <section className="game-stats rpg-stats"><div><span>FOCUS LOGGED</span><strong>{formatDuration(totalSeconds)}</strong></div><div><span>MONSTERS CLEARED</span><strong>{game.defeatedLevels.length} / 10</strong></div><div><span>POINTS SPENT</span><strong>{spentPoints}</strong></div></section>
  </section>;
}
