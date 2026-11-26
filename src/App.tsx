import React from 'react';
import { CircuitCanvas } from './CircuitCanvas';
import { type GateConfig, type PartitionConfig } from './types';

const PARTITIONS: PartitionConfig[] = [
  {
    id: 'partition-1',
    x: 40,
    y: 50,
    width: 440,
    height: 450,
    title: 'Partition 1 (Input Stage)',
    strokeColor: '#2980b9',
    fillColor: 'rgba(41, 128, 185, 0.05)',
  },
  {
    id: 'partition-2',
    x: 540,
    y: 50,
    width: 500,
    height: 500,
    title: 'Partition 2 (Output Stage)',
    strokeColor: '#e67e22',
    fillColor: 'rgba(230, 126, 34, 0.05)',
  },
];

const GATES: GateConfig[] = [
  { id: 'a', type: 'NAND', label: 'a', position: { x: 100, y: 120 } },
  { id: 'b', type: 'NOT', label: 'b', position: { x: 100, y: 260 } },
  { id: 'c', type: 'NOR', label: 'c', position: { x: 360, y: 240 } },
  { id: 'd', type: 'NOR', label: 'd', position: { x: 360, y: 420 } },
  { id: 'e', type: 'NAND', label: 'e', position: { x: 650, y: 180 } },
  { id: 'f', type: 'NAND', label: 'f', position: { x: 650, y: 380 } },
  { id: 'g', type: 'NOR', label: 'g', position: { x: 860, y: 280 } },
  { id: 'h', type: 'NOT', label: 'h', position: { x: 880, y: 480 } },
];

export default function App() {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        margin: 0,
        backgroundColor: '#f4f4f9',
        fontFamily: 'sans-serif',
      }}
    >
      <CircuitCanvas partitions={PARTITIONS} gates={GATES} />
    </div>
  );
}