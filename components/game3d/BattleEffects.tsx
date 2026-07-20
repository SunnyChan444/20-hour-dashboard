"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Vector3Tuple } from "three";
export function BattleEffects({ active, from, to }: { active: boolean; from: Vector3Tuple; to: Vector3Tuple }) { const ref = useRef<Group>(null); useFrame((state) => { if (!ref.current || !active) return; const progress = (state.clock.elapsedTime * 2.3) % 1; ref.current.position.set(from[0] + (to[0] - from[0])*progress, from[1] + .8 + Math.sin(progress*Math.PI)*.8, from[2] + (to[2] - from[2])*progress); ref.current.rotation.y += .16; }); if (!active) return null; return <group ref={ref}><pointLight color="#fff0a2" intensity={4} distance={4}/><mesh><octahedronGeometry args={[.2,0]}/><meshStandardMaterial color="#fff0a2" emissive="#ffd55d" emissiveIntensity={2} flatShading/></mesh></group>; }
