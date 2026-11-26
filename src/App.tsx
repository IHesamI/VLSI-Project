import React, { useMemo } from 'react';
import { CircuitBoard } from './CircuitBoard';
import {
  buildHVHPath,
  buildLinePath,
  buildVHVPath,
  getBottomInput,
  getCenterInput,
  getGateOutput,
  getTopInput,
} from './geometry.ts';
import { type GateConfig, type PartitionConfig, type Point, type WireConfig } from './types';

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
  const { wires, junctions } = useMemo(() => {
    const pos = Object.fromEntries(GATES.map((g) => [g.id, g.position]));

    const outA = getGateOutput(pos.a);
    const outB = getGateOutput(pos.b);
    const outC = getGateOutput(pos.c);
    const outD = getGateOutput(pos.d);
    const outE = getGateOutput(pos.e);
    const outF = getGateOutput(pos.f);
    const outG = getGateOutput(pos.g);
    const outH = getGateOutput(pos.h);

    const wireList: WireConfig[] = [
      // Primary inputs
      { id: 'in-a1', targetGateId: 'a', path: buildLinePath({ x: 10, y: getTopInput(pos.a).y }, getTopInput(pos.a)) },
      { id: 'in-a2', targetGateId: 'a', path: buildLinePath({ x: 10, y: getBottomInput(pos.a).y }, getBottomInput(pos.a)) },
      { id: 'in-b', targetGateId: 'b', path: buildLinePath({ x: 10, y: pos.b.y }, getCenterInput(pos.b)) },
      { id: 'in-d2', targetGateId: 'd', path: buildLinePath({ x: 10, y: getBottomInput(pos.d).y }, getBottomInput(pos.d)) },

      // Internal routing
      { id: 'a-e', sourceGateId: 'a', targetGateId: 'e', path: buildHVHPath(outA, getTopInput(pos.e), 540) },
      { id: 'a-c', sourceGateId: 'a', targetGateId: 'c', path: buildVHVPath(outA, getTopInput(pos.c), 200) },
      { id: 'b-c', sourceGateId: 'b', targetGateId: 'c', path: buildVHVPath(outB, getBottomInput(pos.c), 300) },
      { id: 'b-d', sourceGateId: 'b', targetGateId: 'd', path: buildVHVPath({ x: 300, y: outB.y }, getTopInput(pos.d), 300) },
      { id: 'c-e', sourceGateId: 'c', targetGateId: 'e', path: buildHVHPath(outC, getBottomInput(pos.e), 560) },
      { id: 'c-f', sourceGateId: 'c', targetGateId: 'f', path: buildHVHPath(outC, getTopInput(pos.f), 580) },
      { id: 'd-f', sourceGateId: 'd', targetGateId: 'f', path: buildVHVPath(outD, getBottomInput(pos.f), 500) },
      { id: 'e-g', sourceGateId: 'e', targetGateId: 'g', path: buildHVHPath(outE, getTopInput(pos.g), 780) },
      { id: 'f-h', sourceGateId: 'f', targetGateId: 'h', path: buildHVHPath(outF, getCenterInput(pos.h), 800) },
      { id: 'f-g', sourceGateId: 'f', targetGateId: 'g', path: buildVHVPath({ x: 800, y: outF.y }, getBottomInput(pos.g), 440) },

      // Primary outputs
      { id: 'out-g', sourceGateId: 'g', path: buildLinePath(outG, { x: 1060, y: outG.y }) },
      { id: 'out-h', sourceGateId: 'h', path: buildLinePath(outH, { x: 1060, y: outH.y }) },
    ];

    const junctionList: Point[] = [
      { x: 200, y: outA.y },
      { x: 300, y: outB.y },
      { x: 560, y: outC.y },
      { x: 800, y: outF.y },
    ];

    return { wires: wireList, junctions: junctionList };
  }, []);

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
      <CircuitBoard
        partitions={PARTITIONS}
        gates={GATES}
        wires={wires}
        junctions={junctions}
      />
    </div>
  );
}