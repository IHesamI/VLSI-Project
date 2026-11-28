import React, { useEffect, useMemo, useState } from 'react';
import { CircuitBoard } from './CircuitBoard';
import {
  buildHVHPath,
  buildLinePath,
  buildVHVPath,
  getBottomInput,
  getCenterInput,
  getGateOutput,
  getTopInput,
} from './geometry';
import { runSeedGrowthPartitioning } from './partitioning';
import { type GateConfig, type PartitionConfig, type Point, type WireConfig } from './types';
import { computeDynamicGatePositions } from './layout';

const PARTITIONS: PartitionConfig[] = [
  {
    id: 'partition-1',
    x: 40,
    y: 50,
    width: 440,
    height: 450,
    title: 'Partition 1 (Input Stage)',
    strokeColor: '#2980b9',
    fillColor: 'rgba(41, 128, 185, 0.08)',
  },
  {
    id: 'partition-2',
    x: 540,
    y: 50,
    width: 500,
    height: 500,
    title: 'Partition 2 (Output Stage)',
    strokeColor: '#e67e22',
    fillColor: 'rgba(230, 126, 34, 0.08)',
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

const SPEED_OPTIONS = [
  { label: 'Slow (1.2s)', ms: 1200 },
  { label: 'Normal (0.8s)', ms: 800 },
  { label: 'Fast (0.35s)', ms: 350 },
];

export default function App() {
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(800);

  // 1. Static netlist connections (topology only — does not depend on moving gate positions)
const netlistWires = useMemo<WireConfig[]>(() => {
  const pos = Object.fromEntries(GATES.map((g) => [g.id, g.position]));

  const outA = getGateOutput(pos.a);
  const outB = getGateOutput(pos.b);
  const outC = getGateOutput(pos.c);
  const outD = getGateOutput(pos.d);
  const outE = getGateOutput(pos.e);
  const outF = getGateOutput(pos.f);
  const outG = getGateOutput(pos.g);
  const outH = getGateOutput(pos.h);

  return [
    { id: 'in-a1', targetGateId: 'a', path: buildLinePath({ x: 10, y: getTopInput(pos.a).y }, getTopInput(pos.a)) },
    { id: 'in-a2', targetGateId: 'a', path: buildLinePath({ x: 10, y: getBottomInput(pos.a).y }, getBottomInput(pos.a)) },
    { id: 'in-b', targetGateId: 'b', path: buildLinePath({ x: 10, y: pos.b.y }, getCenterInput(pos.b)) },
    { id: 'in-d2', targetGateId: 'd', path: buildLinePath({ x: 10, y: getBottomInput(pos.d).y }, getBottomInput(pos.d)) },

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

    { id: 'out-g', sourceGateId: 'g', path: buildLinePath(outG, { x: 1060, y: outG.y }) },
    { id: 'out-h', sourceGateId: 'h', path: buildLinePath(outH, { x: 1060, y: outH.y }) },
  ];
}, []);

// 2. Run seed growth first so `history` is already initialized below
const { history } = useMemo(
  () =>
    runSeedGrowthPartitioning(GATES, netlistWires, {
      seeds: {
        'partition-1': 'a',
        'partition-2': 'e',
      },
      maxPerPartition: 4,
    }),
  [netlistWires]
);

// 3. Derive active assignments for the current step
const activeAssignments = useMemo<Record<string, string>>(() => {
  const map: Record<string, string> = {};
  for (let i = 0; i < stepIndex; i++) {
    const entry = history[i];
    if (entry) map[entry.gateId] = entry.partitionId;
  }
  return map;
}, [history, stepIndex]);

// 4. Compute dynamic gate positions from active assignments
const activePositions = useMemo(
  () => computeDynamicGatePositions(GATES, activeAssignments, PARTITIONS),
  [activeAssignments]
);

// 5. Re-route visible wires and junctions from live gate positions
const { wires, junctions } = useMemo(() => {
  const pos = activePositions;

  const outA = getGateOutput(pos.a);
  const outB = getGateOutput(pos.b);
  const outC = getGateOutput(pos.c);
  const outD = getGateOutput(pos.d);
  const outE = getGateOutput(pos.e);
  const outF = getGateOutput(pos.f);
  const outG = getGateOutput(pos.g);
  const outH = getGateOutput(pos.h);

  const midAC_X = Math.round((outA.x + getTopInput(pos.c).x) / 2);
  const midBC_X = Math.round((outB.x + getBottomInput(pos.c).x) / 2);
  const midAE_X = Math.round((outA.x + getTopInput(pos.e).x) / 2);
  const midCE_X = midAE_X + 20;
  const midCF_X = midAE_X + 40;
  const midDF_X = Math.round((outD.x + getBottomInput(pos.f).x) / 2);
  const midEG_X = Math.round((outE.x + getTopInput(pos.g).x) / 2);
  const midFH_X = Math.round((outF.x + getCenterInput(pos.h).x) / 2);
  const midFG_Y = Math.round((outF.y + getBottomInput(pos.g).y) / 2);

  const routedWires: WireConfig[] = [
    { id: 'in-a1', targetGateId: 'a', path: buildLinePath({ x: 10, y: getTopInput(pos.a).y }, getTopInput(pos.a)) },
    { id: 'in-a2', targetGateId: 'a', path: buildLinePath({ x: 10, y: getBottomInput(pos.a).y }, getBottomInput(pos.a)) },
    { id: 'in-b', targetGateId: 'b', path: buildLinePath({ x: 10, y: pos.b.y }, getCenterInput(pos.b)) },
    { id: 'in-d2', targetGateId: 'd', path: buildLinePath({ x: 10, y: getBottomInput(pos.d).y }, getBottomInput(pos.d)) },

    { id: 'a-e', sourceGateId: 'a', targetGateId: 'e', path: buildHVHPath(outA, getTopInput(pos.e), midAE_X) },
    { id: 'a-c', sourceGateId: 'a', targetGateId: 'c', path: buildVHVPath(outA, getTopInput(pos.c), midAC_X) },
    { id: 'b-c', sourceGateId: 'b', targetGateId: 'c', path: buildVHVPath(outB, getBottomInput(pos.c), midBC_X) },
    { id: 'b-d', sourceGateId: 'b', targetGateId: 'd', path: buildVHVPath({ x: midBC_X, y: outB.y }, getTopInput(pos.d), midBC_X) },
    { id: 'c-e', sourceGateId: 'c', targetGateId: 'e', path: buildHVHPath(outC, getBottomInput(pos.e), midCE_X) },
    { id: 'c-f', sourceGateId: 'c', targetGateId: 'f', path: buildHVHPath(outC, getTopInput(pos.f), midCF_X) },
    { id: 'd-f', sourceGateId: 'd', targetGateId: 'f', path: buildVHVPath(outD, getBottomInput(pos.f), midDF_X) },
    { id: 'e-g', sourceGateId: 'e', targetGateId: 'g', path: buildHVHPath(outE, getTopInput(pos.g), midEG_X) },
    { id: 'f-h', sourceGateId: 'f', targetGateId: 'h', path: buildHVHPath(outF, getCenterInput(pos.h), midFH_X) },
    { id: 'f-g', sourceGateId: 'f', targetGateId: 'g', path: buildVHVPath({ x: midFH_X, y: outF.y }, getBottomInput(pos.g), midFG_Y) },

    { id: 'out-g', sourceGateId: 'g', path: buildLinePath(outG, { x: 1060, y: outG.y }) },
    { id: 'out-h', sourceGateId: 'h', path: buildLinePath(outH, { x: 1060, y: outH.y }) },
  ];

  const junctionList: Point[] = [
    { x: midAC_X, y: outA.y },
    { x: midBC_X, y: outB.y },
    { x: midCE_X, y: outC.y },
    { x: midFH_X, y: outF.y },
  ];

  return { wires: routedWires, junctions: junctionList };
}, [activePositions]);

  // Auto-play loop
  useEffect(() => {
    if (!isPlaying) return;

    if (stepIndex >= history.length) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev + 1 >= history.length) {
          setIsPlaying(false);
          return history.length;
        }
        return prev + 1;
      });
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, stepIndex, history.length, speedMs]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    // Restart from step 1 if already at the end
    if (stepIndex >= history.length) {
      setStepIndex(1);
      setIsPlaying(true);
    } else {
      setIsPlaying(true);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };

  const handleStepBack = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(history.length, prev + 1));
  };

  const handleRunAll = () => {
    setIsPlaying(false);
    setStepIndex(history.length);
  };

  const currentEntry = stepIndex > 0 ? history[stepIndex - 1] : null;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px',
        minHeight: '100vh',
        padding: '20px',
        margin: 0,
        backgroundColor: '#f4f4f9',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: '#fff',
          padding: '10px 14px',
          borderRadius: '8px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
        }}
      >
        <button type="button" onClick={handleTogglePlay}>
          {isPlaying ? 'Pause' : 'Auto-Play'}
        </button>
        <button type="button" onClick={handleReset} disabled={stepIndex === 0 && !isPlaying}>
          Reset
        </button>
        <button type="button" onClick={handleStepBack} disabled={stepIndex === 0}>
          Step Back
        </button>
        <button type="button" onClick={handleStepForward} disabled={stepIndex >= history.length}>
          Step Forward
        </button>
        <button type="button" onClick={handleRunAll} disabled={stepIndex >= history.length}>
          Run All
        </button>

        <label style={{ marginLeft: '8px', fontSize: '14px' }}>
          Speed:{' '}
          <select
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
          >
            {SPEED_OPTIONS.map((opt) => (
              <option key={opt.ms} value={opt.ms}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <span style={{ marginLeft: '8px', fontSize: '14px', color: '#444' }}>
          Step {stepIndex} / {history.length}
        </span>
      </div>

      <div style={{ fontSize: '14px', color: '#222', minHeight: '20px' }}>
        {currentEntry ? (
          <>
            Assigned gate <strong>{currentEntry.gateId.toUpperCase()}</strong> to{' '}
            <strong>{currentEntry.partitionId}</strong> — {currentEntry.reason}
          </>
        ) : (
          'Click Auto-Play or Step Forward to start seed growth.'
        )}
      </div>

      <CircuitBoard
      finished={stepIndex >= history.length}
        gatePositions={activePositions}
        partitions={PARTITIONS}
        gates={GATES}
        wires={wires}
        junctions={junctions}
        assignments={activeAssignments}
        currentGateId={currentEntry?.gateId ?? null}
      />
    </div>
  );
}