import { BUBBLE_RADIUS, GATE_SIZE, PIN_OFFSET_Y } from './constants';
import { type Point } from './types';

export function getGateOutput(pos: Point): Point {
  return {
    x: pos.x + GATE_SIZE + BUBBLE_RADIUS * 2,
    y: pos.y,
  };
}

export function getTopInput(pos: Point): Point {
  return { x: pos.x, y: pos.y - PIN_OFFSET_Y };
}

export function getBottomInput(pos: Point): Point {
  return { x: pos.x, y: pos.y + PIN_OFFSET_Y };
}

export function getCenterInput(pos: Point): Point {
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