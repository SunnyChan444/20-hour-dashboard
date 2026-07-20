"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { Vector3Tuple } from "three";
export function CameraController({ target, distance = 11 }: { target: Vector3Tuple; distance?: number }) { const { camera } = useThree(); const desired = useMemo(() => new THREE.Vector3(), []); const lookAt = useMemo(() => new THREE.Vector3(), []); const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches; useEffect(() => { desired.set(target[0],target[1]+5.2,target[2]+distance); lookAt.set(...target); }, [target, distance, desired, lookAt]); useFrame(() => { if (document.hidden) return; camera.position.lerp(desired, reduced ? .16 : .055); camera.lookAt(lookAt); }); return null; }
