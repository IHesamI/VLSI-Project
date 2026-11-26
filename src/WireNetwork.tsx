import React, { useEffect } from 'react';
import { PIN_OFFSET_Y } from './consts';
import {
  drawJunction,
  drawPathHVH,
  drawPathVHV,
  drawWire,
  getGateOutputPoint,
} from './drawHelpers';
import { type GateConfig } from './types';

interface WireNetworkProps {
  ctx: CanvasRenderingContext2D | null;
  gatesById: Record<string, GateConfig>;
}

export const WireNetwork: React.FC<WireNetworkProps> = ({ ctx, gatesById }) => {
  useEffect(() => {
    if (!ctx) return;

    const posA = gatesById.a.position;
    const posB = gatesById.b.position;
    const posC = gatesById.c.position;
    const posD = gatesById.d.position;
    const posE = gatesById.e.position;
    const posF = gatesById.f.position;
    const posG = gatesById.g.position;
    const posH = gatesById.h.position;

    // Primary inputs
    drawWire(ctx, 10, posA.y - PIN_OFFSET_Y, posA.x, posA.y - PIN_OFFSET_Y);
    drawWire(ctx, 10, posA.y + PIN_OFFSET_Y, posA.x, posA.y + PIN_OFFSET_Y);
    drawWire(ctx, 10, posB.y, posB.x, posB.y);
    drawWire(ctx, 10, posD.y + PIN_OFFSET_Y, posD.x, posD.y + PIN_OFFSET_Y);

    // Gate A outputs
    const outA = getGateOutputPoint(posA);
    drawPathHVH(ctx, outA.x, outA.y, posE.x, posE.y - PIN_OFFSET_Y, 540);
    drawPathVHV(ctx, outA.x, outA.y, posC.x, posC.y - PIN_OFFSET_Y, 200);
    drawJunction(ctx, 200, outA.y);

    // Gate B outputs
    const outB = getGateOutputPoint(posB);
    drawPathVHV(ctx, outB.x, outB.y, posC.x, posC.y + PIN_OFFSET_Y, 300);
    drawJunction(ctx, 300, outB.y);
    drawPathVHV(ctx, 300, outB.y, posD.x, posD.y - PIN_OFFSET_Y, 300);

    // Gate C outputs
    const outC = getGateOutputPoint(posC);
    drawPathHVH(ctx, outC.x, outC.y, posE.x, posE.y + PIN_OFFSET_Y, 560);
    drawJunction(ctx, 560, outC.y);
    drawPathHVH(ctx, outC.x, outC.y, posF.x, posF.y - PIN_OFFSET_Y, 580);

    // Gate D outputs
    const outD = getGateOutputPoint(posD);
    drawPathVHV(ctx, outD.x, outD.y, posF.x, posF.y + PIN_OFFSET_Y, 500);

    // Gate E outputs
    const outE = getGateOutputPoint(posE);
    drawPathHVH(ctx, outE.x, outE.y, posG.x, posG.y - PIN_OFFSET_Y, 780);

    // Gate F outputs
    const outF = getGateOutputPoint(posF);
    drawPathHVH(ctx, outF.x, outF.y, posH.x, posH.y, 800);
    drawJunction(ctx, 800, outF.y);
    drawPathVHV(ctx, 800, outF.y, posG.x, posG.y + PIN_OFFSET_Y, 440);

    // Primary outputs
    const outG = getGateOutputPoint(posG);
    const outH = getGateOutputPoint(posH);
    drawWire(ctx, outG.x, outG.y, 1060, outG.y);
    drawWire(ctx, outH.x, outH.y, 1060, outH.y);
  }, [ctx, gatesById]);

  return null;
};