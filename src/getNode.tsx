import React from 'react';
import { BUBBLE_RADIUS, GATE_SIZE, PIN_OFFSET_Y, STROKE_WIDTH } from './constants';
import { type GateConfig, type PinKind } from './types';

interface GateNodeProps {
  gate: GateConfig;
  isHighlighted: boolean;
  isCurrentStep: boolean;
  partitionColor?: string;
  onHover: (gateId: string | null) => void;
  onStartDrag: (gateId: string, e: React.PointerEvent<SVGGElement>) => void;
  onPinClick: (gateId: string, pin: PinKind, e: React.MouseEvent) => void;
}

export const GateNode: React.FC<GateNodeProps> = ({
  gate,
  isHighlighted,
  isCurrentStep,
  partitionColor,
  onHover,
  onStartDrag,
  onPinClick,
}) => {
  const { id, type, label, position } = gate;
  const { x, y } = position;
  const half = GATE_SIZE / 2;
  const fill = partitionColor ?? '#fff';
  const stroke = isCurrentStep ? '#e74c3c' : isHighlighted ? '#2980b9' : '#000';
  const strokeWidth = isCurrentStep ? STROKE_WIDTH + 2 : STROKE_WIDTH;

  const renderBody = () => {
    if (type === 'NAND') {
      const d = `M ${x} ${y - half} L ${x + half} ${y - half} A ${half} ${half} 0 0 1 ${x + half} ${y + half} L ${x} ${y + half} Z`;
      return <path d={d} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />;
    }

    if (type === 'NOR') {
      const d = `M ${x} ${y - half} Q ${x + 20} ${y} ${x} ${y + half} Q ${x + GATE_SIZE} ${y + half} ${x + GATE_SIZE} ${y} Q ${x + GATE_SIZE} ${y - half} ${x} ${y - half} Z`;
      return <path d={d} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />;
    }

    const d = `M ${x} ${y - half} L ${x + GATE_SIZE} ${y} L ${x} ${y + half} Z`;
    return <path d={d} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />;
  };

  const labelOffset =
    type === 'NOR'
      ? { dx: 28, dy: 10 }
      : type === 'NOT'
      ? { dx: 18, dy: 42 }
      : { dx: 18, dy: 10 };

  const inputPins: PinKind[] =
    type === 'NOT' ? ['center'] : ['top', 'bottom'];

  const getPinY = (pin: PinKind) => {
    if (pin === 'top') return y - PIN_OFFSET_Y;
    if (pin === 'bottom') return y + PIN_OFFSET_Y;
    return y;
  };

  return (
    <g
      style={{ cursor: 'grab' }}
      onPointerDown={(e) => onStartDrag(id, e)}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
    >
      {renderBody()}
      <circle
        cx={x + GATE_SIZE + BUBBLE_RADIUS}
        cy={y}
        r={BUBBLE_RADIUS}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
      <text
        x={x + labelOffset.dx}
        y={y + labelOffset.dy}
        fill={isHighlighted ? '#2980b9' : '#333'}
        fontFamily="Arial, sans-serif"
        fontSize={26}
        fontWeight="bold"
        style={{ userSelect: 'none', pointerEvents: 'none' }}
      >
        {label}
      </text>

      {/* Interactive input pins */}
      {inputPins.map((pin) => (
        <circle
          key={pin}
          cx={x}
          cy={getPinY(pin)}
          r={5}
          fill="#fff"
          stroke="#2980b9"
          strokeWidth={1.5}
          style={{ cursor: 'crosshair' }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => onPinClick(id, pin, e)}
        />
      ))}

      {/* Interactive output pin */}
      <circle
        cx={x + GATE_SIZE + BUBBLE_RADIUS * 2}
        cy={y}
        r={5}
        fill="#fff"
        stroke="#e67e22"
        strokeWidth={1.5}
        style={{ cursor: 'crosshair' }}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => onPinClick(id, 'output', e)}
      />
    </g>
  );
};