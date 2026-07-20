"use client";
export function WebGLFallback({ label = "3D world" }: { label?: string }) { return <div className="webgl-fallback" role="status"><span>✦</span><div><b>{label} is shown in map mode</b><p>Your browser could not start the 3D scene. All progress controls remain available below.</p></div></div>; }
