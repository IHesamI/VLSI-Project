import { BUBBLE_RADIUS, GATE_SIZE, PIN_OFFSET_Y } from './constants';
import { type ComputedWire, type GateConfig, type PinKind, type Point,type  WireSpec } from './types';


export function getTopInput(pos: Point): Point {
  return { x: pos.x, y: pos.y - PIN_OFFSET_Y };
}

export function getBottomInput(pos: Point): Point {
  return { x: pos.x, y: pos.y + PIN_OFFSET_Y };
}

export function getCenterInput(pos: Point): Point {
  return { x: pos.x, y: pos.y };
}

export function getGateOutput(pos: Point): Point {
  return {
    x: pos.x + GATE_SIZE + BUBBLE_RADIUS * 2,
    y: pos.y,
  };
}

export function getGateInput(pos: Point, pin: PinKind): Point {
  if (pin === 'top') return { x: pos.x, y: pos.y - PIN_OFFSET_Y };
  if (pin === 'bottom') return { x: pos.x, y: pos.y + PIN_OFFSET_Y };
  if (pin === 'output') return getGateOutput(pos);
  return { x: pos.x, y: pos.y };
}

export function buildLinePath(start: Point, end: Point): string {
  return `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
}

export function buildHVHPath(start: Point, end: Point, midX: number): string {
  return `M ${start.x} ${start.y} H ${midX} V ${end.y} H ${end.x}`;
}

export function buildVHVPath(start: Point, end: Point, midY: number): string {
  return `M ${start.x} ${start.y} V ${midY} H ${end.x} V ${end.y}`;
}

export function computeWire(
  wire: WireSpec,
  gatesById: Record<string, GateConfig>
): ComputedWire {
  const sourceGate = wire.sourceGateId ? gatesById[wire.sourceGateId] : undefined;
  const targetGate = wire.targetGateId ? gatesById[wire.targetGateId] : undefined;

  const start: Point = sourceGate
    ? getGateInput(sourceGate.position, wire.sourcePin ?? 'output')
    : wire.sourcePoint ?? { x: 10, y: 100 };

  const end: Point = targetGate
    ? getGateInput(targetGate.position, wire.targetPin ?? 'center')
    : wire.targetPoint ?? { x: 1060, y: 100 };

  let path: string;
  if (wire.routeStyle === 'hvh') {
    const midX = wire.midCoord ?? (start.x + end.x) / 2;
    path = buildHVHPath(start, end, midX);
  } else if (wire.routeStyle === 'vhv') {
    const midY = wire.midCoord ?? (start.y + end.y) / 2;
    path = buildVHVPath(start, end, midY);
  } else {
    path = buildLinePath(start, end);
  }

  return { ...wire, path, start, end };
}