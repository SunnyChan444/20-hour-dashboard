"use client";
import type { JourneyMilestone, WorldQuality } from "@/types";
import type { Vector3Tuple } from "three";
import { WorldCanvas } from "@/components/world/WorldCanvas";
import { WorldLighting } from "@/components/world/WorldLighting";
import { CloudLayer } from "@/components/world/CloudLayer";
import { TravellerCharacter } from "@/components/world/TravellerCharacter";
import { CameraController } from "@/components/world/CameraController";
import { JourneyIslandNode } from "./JourneyIslandNode";
import { JourneyRoute } from "./JourneyRoute";
const route: Vector3Tuple[] = [[-7,0,0],[-4,.75,-2],[-1,.25,1],[2,1,-1],[5,.4,1],[8,1.1,-1],[11,.45,1],[14,.9,-1],[17,.4,0],[20,.8,-1]];
export function JourneyWorldView({ milestones, focusedIndex, quality, travelPulse }: { milestones: JourneyMilestone[]; focusedIndex: number; quality: WorldQuality; travelPulse: boolean }) { const completed = milestones.filter((milestone) => milestone.completedAt).length; const travellerIndex = Math.min(Math.max(completed, 0), Math.max(0,milestones.length-1)); const target = route[Math.min(focusedIndex, route.length-1)] ?? route[0]; return <WorldCanvas quality={quality} label="Journey Archipelago 3D roadmap" className="journey-world-canvas"><WorldLighting night={false}/><CloudLayer/><CloudLayer depth={2}/><CameraController target={target} distance={10.5}/>{milestones.map((milestone,index) => <JourneyIslandNode key={milestone.id} position={route[index] ?? route[route.length-1]} location={milestone.locationType} complete={!!milestone.completedAt} active={!milestone.completedAt && index === completed} locked={!milestone.completedAt && index > completed}/>) }<JourneyRoute points={route.slice(0,Math.max(milestones.length,1))} completed={completed}/><TravellerCharacter position={[(route[travellerIndex] ?? route[0])[0]-.3,(route[travellerIndex] ?? route[0])[1]+.43,(route[travellerIndex] ?? route[0])[2]+.2]} walking={travelPulse} celebration={travelPulse}/></WorldCanvas>; }
