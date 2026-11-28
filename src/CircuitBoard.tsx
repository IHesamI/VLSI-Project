import React, { useState } from 'react';
import { SVG_HEIGHT, SVG_WIDTH } from './constants';
import { GateNode } from './GateNode';
import { PartitionBox } from './PartitionBox';
import { type GateConfig, type PartitionConfig, type Point, type WireConfig } from './types';
import { WireNetwork } from './WireNetwork';

interface CircuitBoardProps {
  partitions: PartitionConfig[];
  gates: GateConfig[];
  wires: WireConfig[];
  junctions: Point[];
  assignments: Record<string, string> | null,
  currentGateId: string | null
  finished,
}

export const CircuitBoard: React.FC<CircuitBoardProps> = ({
  partitions,
  gates,
  wires,
  junctions,
  assignments,
  currentGateId,
  gatePositions,
  finished
}) => {
  const [activeGateId, setActiveGateId] = useState<string | null>(null);


  return (
    <svg
      viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
      width={SVG_WIDTH}
      height={SVG_HEIGHT}
      style={{
        backgroundColor: 'white',
        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
        borderRadius: '8px',
        maxWidth: '100%',
        height: 'auto',
      }}
    >
      {finished && partitions.map((partition) => (
        <PartitionBox key={partition.id} partition={partition} />
      ))}

      <WireNetwork
        wires={wires}
        junctions={junctions}
        activeGateId={activeGateId}
      />

      {gates.map((gate) => (
        <GateNode
          position={gatePositions[gate.id] ?? gate.position}
          isCurrentStep={currentGateId === gate.id}
          partitionColor={assignments![gate.id]}
          key={gate.id}
          gate={gate}
          isHighlighted={activeGateId === gate.id}
          onHover={setActiveGateId}
        />
      ))}
    </svg>
  );
};