import React from 'react';
import { BUBBLE_RADIUS, GATE_SIZE, STROKE_WIDTH } from './constants';
import { type GateConfig } from './types';

interface GateNodeProps {
  gate: GateConfig;
  isHighlighted: boolean;
  onHover: (gateId: string | null) => void;
}

export const GateNode: React.FC<GateNodeProps> = ({
  gate,
  isHighlighted,
  onHover,
}) => {
  const { id, type, label, position } = gate;
  const { x, y } = position;
  const half = GATE_SIZE / 2;
  const stroke = isHighlighted ? '#2980b9' : '#000';

  const renderBody = () => {
    if (type === 'NAND') {
      const d = `M ${x} ${y - half} L ${x + half} ${y - half} A ${half} ${half} 0 0 1 ${x + half} ${y + half} L ${x} ${y + half} Z`;
      return <path d={d} fill="#fff" stroke={stroke} strokeWidth={STROKE_WIDTH} />;
    }

    if (type === 'NOR') {
      const d = `M ${x} ${y - half} Q ${x + 20} ${y} ${x} ${y + half} Q ${x + GATE_SIZE} ${y + half} ${x + GATE_SIZE} ${y} Q ${x + GATE_SIZE} ${y - half} ${x} ${y - half} Z`;
      return <path d={d} fill="#fff" stroke={stroke} strokeWidth={STROKE_WIDTH} />;
    }

    const d = `M ${x} ${y - half} L ${x + GATE_SIZE} ${y} L ${x} ${y + half} Z`;
    return <path d={d} fill="#fff" stroke={stroke} strokeWidth={STROKE_WIDTH} />;
  };

  const labelOffset =
    type === 'NOR'
      ? { dx: 28, dy: 10 }
      : type === 'NOT'
      ? { dx: 18, dy: 42 }
      : { dx: 18, dy: 10 };

  return (
    <g
      style={{ cursor: 'pointer' }}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
    >
      {renderBody()}
      <circle
        cx={x + GATE_SIZE + BUBBLE_RADIUS}
        cy={y}
        r={BUBBLE_RADIUS}
        fill="#fff"
        stroke={stroke}
        strokeWidth={STROKE_WIDTH}
      />
      <text
        x={x + labelOffset.dx}
        y={y + labelOffset.dy}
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