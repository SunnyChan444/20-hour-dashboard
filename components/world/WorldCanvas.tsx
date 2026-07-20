"use client";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import type { WorldQuality } from "@/types";
import { WebGLFallback } from "./WebGLFallback";
import { WorldLoadingFallback } from "./WorldLoadingFallback";

type Props = { children: ReactNode; quality: WorldQuality; label: string; className?: string };
export function WorldCanvas({ children, quality, label, className = "" }: Props) {
  const [webgl, setWebgl] = useState<boolean | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try { const canvas = document.createElement("canvas"); setWebgl(!!(canvas.getContext("webgl2") || canvas.getContext("webgl"))); } catch { setWebgl(false); }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const effectiveQuality = useMemo(() => { if (quality === "performance") return "performance"; if (typeof navigator !== "undefined" && (navigator.hardwareConcurrency ?? 8) <= 4) return "performance"; return "standard"; }, [quality]);
  if (webgl === null) return <WorldLoadingFallback/>;
  if (!webgl) return <WebGLFallback label={label}/>;
  return <div className={`world-canvas ${className}`}><Canvas aria-label={label} role="img" dpr={effectiveQuality === "performance" ? [1, 1.1] : [1, 1.45]} shadows={effectiveQuality === "standard"} camera={{ position: [0, 5.8, 12], fov: 38 }} gl={{ antialias: effectiveQuality === "standard", powerPreference: effectiveQuality === "performance" ? "low-power" : "high-performance" }}><Suspense fallback={null}>{children}</Suspense></Canvas></div>;
}
