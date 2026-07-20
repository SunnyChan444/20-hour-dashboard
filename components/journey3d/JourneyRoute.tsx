"use client";
import type { Vector3Tuple } from "three";
import { StoneBridge } from "@/components/world/StoneBridge";
export function JourneyRoute({ points, completed }: { points: Vector3Tuple[]; completed: number }) { return <>{points.slice(1).map((point, index) => <StoneBridge key={index} from={[points[index][0]+1.1,points[index][1]+.25,points[index][2]]} to={[point[0]-1.1,point[1]+.25,point[2]]} open={index < completed}/>)}</>; }
