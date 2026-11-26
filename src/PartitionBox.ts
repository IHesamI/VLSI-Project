import React, { useEffect } from 'react';
import { LINE_WIDTH } from './consts';
import { type PartitionConfig  } from './types';

interface PartitionBoxProps {
  ctx: CanvasRenderingContext2D | null;
  partition: PartitionConfig;
}

export const PartitionBox: React.FC<PartitionBoxProps> = ({ ctx, partition }) => {
  useEffect(() => {
    if (!ctx) return;

    const { x, y, width, height, title, strokeColor, fillColor } = partition;

    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([8, 6]);
    ctx.rect(x, y, width, height);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = LINE_WIDTH;
    ctx.stroke();
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.restore();

    ctx.font = 'bold 16px Arial';
    ctx.fillStyle = strokeColor;
    ctx.fillText(title, x + 15, y + 25);
  }, [ctx, partition]);

  return null;
};