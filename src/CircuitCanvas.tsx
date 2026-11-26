import React, { useEffect, useRef, useState } from 'react';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './consts';
import { GateNode } from './GateNode';
import { PartitionBox } from './PartitionBox';
import { type GateConfig, type PartitionConfig } from './types';
import { WireNetwork } from './WireNetwork';

interface CircuitCanvasProps {
  partitions: PartitionConfig[];
  gates: GateConfig[];
}

export const CircuitCanvas: React.FC<CircuitCanvasProps> = ({ partitions, gates }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ctx, setCtx] = useState<CanvasRenderingContext2D | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    context.clearRect(0, 0, canvas.width, canvas.height);
    setCtx(context);
  }, [partitions, gates]);

  const gatesById = gates.reduce<Record<string, GateConfig>>((acc, gate) => {
    acc[gate.id] = gate;
    return acc;
  }, {});

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      style={{
        backgroundColor: 'white',
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        borderRadius: '8px',
      }}
    >
      {partitions.map((partition) => (
        <PartitionBox key={partition.id} ctx={ctx} partition={partition} />
      ))}
      <WireNetwork ctx={ctx} gatesById={gatesById} />
      {gates.map((gate) => (
        <GateNode key={gate.id} ctx={ctx} gate={gate} />
      ))}
    </canvas>
  );
};