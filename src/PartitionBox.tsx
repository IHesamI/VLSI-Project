import React from 'react';
import { STROKE_WIDTH } from './constants';
import { type PartitionConfig } from './types';

interface PartitionBoxProps {
  partition: PartitionConfig;
}

export const PartitionBox: React.FC<PartitionBoxProps> = ({ partition }) => {
  const { x, y, width, height, title, strokeColor, fillColor } = partition;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth={STROKE_WIDTH}
        strokeDasharray="8 6"
      />
      <text
        x={x + 15}
        y={y + 25}
        fill={strokeColor}
        fontFamily="Arial, sans-serif"
        fontSize={16}
        fontWeight="bold"
      >
        {title}
      </text>
    </g>
  );
};