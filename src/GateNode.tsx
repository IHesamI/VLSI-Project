import React, { useEffect } from 'react';
import { drawGateShape } from './drawHelpers';
import { type GateConfig } from './types';

interface GateNodeProps {
  ctx: CanvasRenderingContext2D | null;
  gate: GateConfig;
}

export const GateNode: React.FC<GateNodeProps> = ({ ctx, gate }) => {
  useEffect(() => {
    if (!ctx) return;
    drawGateShape(ctx, gate.type, gate.position, gate.label);
  }, [ctx, gate]);

  return null;
};