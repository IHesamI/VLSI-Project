import React from 'react';
import { BUBBLE_RADIUS, GATE_SIZE, STROKE_WIDTH } from './constants';
import { type GateConfig, type Point } from './types';

interface GateNodeProps {
  gate: GateConfig;
  position: Point;
  isHighlighted: boolean;
  isCurrentStep: boolean;
  partitionColor?: string;
  onHover: (gateId: string | null) => void;
}

export const GateNode: React.FC<GateNodeProps> = ({
  gate,
  position,
  isHighlighted,
  isCurrentStep,
  partitionColor,
  onHover,
}) => {
  const { id, type, label } = gate;
  const half = GATE_SIZE / 2;
  const stroke = isCurrentStep ? '#e74c3c' : isHighlighted ? '#2980b9' : '#000';
  const strokeWidth = isCurrentStep ? STROKE_WIDTH + 1.5 : STROKE_WIDTH;

  const renderBody = () => {
    if (type === 'NAND') {
      const d = `M 0 ${-half} L ${half} ${-half} A ${half} ${half} 0 0 1 ${half} ${half} L 0 ${half} Z`;
      return <path d={d} fill={partitionColor ?? '#fff'} stroke={stroke} strokeWidth={strokeWidth} />;
    }

    if (type === 'NOR') {
      const d = `M 0 ${-half} Q 20 0 0 ${half} Q ${GATE_SIZE} ${half} ${GATE_SIZE} 0 Q ${GATE_SIZE} ${-half} 0 ${-half} Z`;
      return <path d={d} fill={partitionColor ?? '#fff'} stroke={stroke} strokeWidth={strokeWidth} />;
    }

    const d = `M 0 ${-half} L ${GATE_SIZE} 0 L 0 ${half} Z`;
    return <path d={d} fill={partitionColor ?? '#fff'} stroke={stroke} strokeWidth={strokeWidth} />;
  };

  const labelOffset =
    type === 'NOR'
      ? { dx: 28, dy: 10 }
      : type === 'NOT'
      ? { dx: 18, dy: 42 }
      : { dx: 18, dy: 10 };

  return (
    <g
      transform={`translate(${position.x}, ${position.y})`}
      style={{
        cursor: 'pointer',
        transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
    >
      {renderBody()}
      <circle
        cx={GATE_SIZE + BUBBLE_RADIUS}
        cy={0}
        r={BUBBLE_RADIUS}
        fill={partitionColor ?? '#fff'}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
      <text
        x={labelOffset.dx}
        y={labelOffset.dy}
        fill={isHighlighted ? '#2980b9' : '#333'}
        fontFamily="Arial, sans-serif"
        fontSize={26}
        fontWeight="bold"
      >
        {label}
      </text>
    </g>
  );
};