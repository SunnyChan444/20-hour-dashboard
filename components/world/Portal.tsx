"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, Vector3Tuple } from "three";
export function Portal({ position, open = false }: { position: Vector3Tuple; open?: boolean }) { const ref = useRef<Group>(null); useFrame((state) => { if (ref.current && open) ref.current.rotation.z = state.clock.elapsedTime * .7; }); return <group position={position}><group ref={ref}><mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.64,.12,6,18]}/><meshStandardMaterial color={open ? "#8fe8e0" : "#78879b"} emissive={open ? "#41c7c2" : "#000000"} emissiveIntensity={open ? 1.4 : 0} flatShading/></mesh></group>{open && <pointLight color="#84eee1" intensity={2} distance={4}/>}</group>; }
