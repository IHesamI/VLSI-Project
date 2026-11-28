export type PinKind = 'top' | 'bottom' | 'center' | 'output';

export type RouteStyle = 'hvh' | 'vhv' | 'line';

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

export interface WireSpec {
  id: string;
  sourceGateId?: string;
  sourcePoint?: Point; // used for primary inputs
  sourcePin?: PinKind;
  targetGateId?: string;
  targetPoint?: Point; // used for primary outputs
  targetPin?: PinKind;
  routeStyle: RouteStyle;
  midCoord?: number; // midX for 'hvh', midY for 'vhv'
}

export interface ComputedWire extends WireSpec {
  path: string;
  start: Point;
  end: Point;
}