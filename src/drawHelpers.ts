import { BUBBLE_RADIUS, GATE_SIZE, JUNCTION_RADIUS, LINE_WIDTH } from './consts';
import { type GateType, type Point } from './types';

export function getGateOutputPoint(pos: Point): Point {
  return {
    x: pos.x + GATE_SIZE + BUBBLE_RADIUS * 2,
    y: pos.y,
  };
}

export function drawWire(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = LINE_WIDTH;
  ctx.stroke();
}

export function drawPathHVH(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  midX: number
): void {
  drawWire(ctx, x1, y1, midX, y1);
  drawWire(ctx, midX, y1, midX, y2);
  drawWire(ctx, midX, y2, x2, y2);
}

export function drawPathVHV(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  midY: number
): void {
  drawWire(ctx, x1, y1, x1, midY);
  drawWire(ctx, x1, midY, x2, midY);
  drawWire(ctx, x2, midY, x2, y2);
}

export function drawJunction(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.beginPath();
  ctx.arc(x, y, JUNCTION_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = '#000';
  ctx.fill();
}

export function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font = 'bold 26px Arial',
  color = '#333'
): void {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function drawInversionBubble(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.beginPath();
  ctx.arc(x + GATE_SIZE + BUBBLE_RADIUS, y, BUBBLE_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = LINE_WIDTH;
  ctx.stroke();
}

export function drawGateShape(
  ctx: CanvasRenderingContext2D,
  type: GateType,
  { x, y }: Point,
  label?: string
): void {
  const half = GATE_SIZE / 2;
  ctx.strokeStyle = '#000';
  ctx.lineWidth = LINE_WIDTH;

  if (type === 'NAND') {
    ctx.beginPath();
    ctx.moveTo(x, y - half);
    ctx.lineTo(x + half, y - half);
    ctx.arc(x + half, y, half, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(x, y + half);
    ctx.closePath();
    ctx.stroke();
    drawInversionBubble(ctx, x, y);
    if (label) drawLabel(ctx, label, x + 18, y + 10);
    return;
  }

  if (type === 'NOR') {
    ctx.beginPath();
    ctx.moveTo(x, y - half);
    ctx.quadraticCurveTo(x + 20, y, x, y + half);
    ctx.quadraticCurveTo(x + GATE_SIZE, y + half, x + GATE_SIZE, y);
    ctx.quadraticCurveTo(x + GATE_SIZE, y - half, x, y - half);
    ctx.closePath();
    ctx.stroke();
    drawInversionBubble(ctx, x, y);
    if (label) drawLabel(ctx, label, x + 28, y + 10);
    return;
  }

  // NOT gate
  ctx.beginPath();
  ctx.moveTo(x, y - half);
  ctx.lineTo(x + GATE_SIZE, y);
  ctx.lineTo(x, y + half);
  ctx.closePath();
  ctx.stroke();
  drawInversionBubble(ctx, x, y);
  if (label) drawLabel(ctx, label, x + 18, y + 42);
}