import React from 'react';
import { JUNCTION_RADIUS, STROKE_WIDTH } from './constants';
import { type Point,type WireConfig } from './types';

interface WireNetworkProps {
  wires: WireConfig[];
  junctions: Point[];
  activeGateId: string | null;
}

export const WireNetwork: React.FC<WireNetworkProps> = ({
  wires,
  junctions,
  activeGateId,
}) => {
  return (
    <g>
      {wires.map((wire) => {
        const isHighlighted =
          activeGateId !== null &&
          (wire.sourceGateId === activeGateId || wire.targetGateId === activeGateId);

        return (
          <path
            key={wire.id}
            d={wire.path}
            fill="none"
            stroke={isHighlighted ? '#2980b9' : '#000'}
            strokeWidth={isHighlighted ? STROKE_WIDTH + 1 : STROKE_WIDTH}
          />
        );
      })}

      {junctions.map((pt, index) => (
        <circle
          key={`junction-${index}`}
          cx={pt.x}
          cy={pt.y}
          r={JUNCTION_RADIUS}
          fill="#000"
        />
      ))}
    </g>
  );
};