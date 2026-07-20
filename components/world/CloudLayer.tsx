"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
export function CloudLayer({ depth = 0 }: { depth?: number }) { const ref = useRef<Group>(null); useFrame((state) => { if (ref.current) ref.current.position.x = Math.sin(state.clock.elapsedTime * .08 + depth) * .5; }); const clouds = [[-9,3.4,-7],[7,2.6,-9],[-3,4.5,-12],[11,4,-14]] as const; return <group ref={ref}>{clouds.map(([x,y,z], index) => <group key={index} position={[x,y + depth*.2,z]}>{[-.65,0,.65].map((offset) => <mesh key={offset} position={[offset,Math.abs(offset)*.12,0]}><sphereGeometry args={[.72,6,5]}/><meshStandardMaterial color="#ecf5f5" transparent opacity={.65} flatShading/></mesh>)}</group>)}</group>; }
