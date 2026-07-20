"use client";
import type { Vector3Tuple } from "three";
import type { WorldQuality } from "@/types";
import { WorldCanvas } from "@/components/world/WorldCanvas";
import { WorldLighting } from "@/components/world/WorldLighting";
import { CloudLayer } from "@/components/world/CloudLayer";
import { FloatingIsland } from "@/components/world/FloatingIsland";
import { CrystalCheckpoint } from "@/components/world/CrystalCheckpoint";
import { StoneBridge } from "@/components/world/StoneBridge";
import { Portal } from "@/components/world/Portal";
import { TravellerCharacter } from "@/components/world/TravellerCharacter";
import { CameraController } from "@/components/world/CameraController";
import { MonsterModel } from "./MonsterModel";
import { BattleEffects } from "./BattleEffects";

const islands: Vector3Tuple[] = [[-8,0,1],[-5,.6,-2],[-2,1,1],[1,.45,-2],[4,1.1,.6],[7,.5,-1],[10,1.2,1],[13,.55,-2],[16,1,0],[19,.6,-1]];
type Props = { selectedLevel: number; defeatedLevels: number[]; quality: WorldQuality; battlePulse: boolean };
export function FocusIslandsView({ selectedLevel, defeatedLevels, quality, battlePulse }: Props) { const currentLevel = islands.findIndex((_, index) => !defeatedLevels.includes(index + 1)) + 1 || 10; const travellerIndex = Math.max(0, currentLevel - 1); const selectedIndex = selectedLevel - 1; const target = islands[selectedIndex]; return <WorldCanvas quality={quality} label="Focus Islands 3D adventure world" className="focus-islands-canvas"><WorldLighting night={selectedLevel >= 8}/><CloudLayer/><CloudLayer depth={2}/><CameraController target={target}/>{islands.map((position, index) => { const level = index + 1; const complete = defeatedLevels.includes(level); const active = level === currentLevel; const locked = !complete && level > currentLevel; return <group key={level}><FloatingIsland position={position} scale={level === 10 ? 1.18 : .86 + (index%3)*.08} complete={complete} active={active} trees={locked ? 1 : 2}><CrystalCheckpoint position={[0,.4,0]} active={active} complete={complete}/>{level === 10 ? <Portal position={[.85,.44,-.3]} open={complete}/> : null}{!complete && level === selectedLevel ? <MonsterModel level={level} position={[.55,.47,.28]} defeated={false} struck={battlePulse}/> : complete && level === selectedLevel ? <MonsterModel level={level} position={[.55,.47,.28]} defeated/> : null}</FloatingIsland>{index > 0 && <StoneBridge from={[islands[index-1][0]+1.35,islands[index-1][1]+.24,islands[index-1][2]]} to={[position[0]-1.35,position[1]+.24,position[2]]} open={defeatedLevels.includes(level-1)}/>}</group>; })}<TravellerCharacter position={[islands[travellerIndex][0]-.35,islands[travellerIndex][1]+.42,islands[travellerIndex][2]+.2]} walking={battlePulse} celebration={battlePulse}/><BattleEffects active={battlePulse} from={[islands[travellerIndex][0],islands[travellerIndex][1]+1,islands[travellerIndex][2]]} to={[target[0],target[1]+1,target[2]]}/></WorldCanvas>; }
