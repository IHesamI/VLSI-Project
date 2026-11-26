export interface Point {
  x: number;
  y: number;
}

export type GateType = 'NAND' | 'NOR' | 'NOT';

export interface GateConfig {
  id: string;
  type: GateType;
  label: string;
  position: Point;
}

export interface PartitionConfig {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  strokeColor: string;
  fillColor: string;
}

export interface WireConfig {
  id: string;
  sourceGateId?: string;
  targetGateId?: string;
  path: string;
}