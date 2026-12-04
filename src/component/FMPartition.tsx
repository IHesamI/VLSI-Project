import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { FM_algorithm } from '../utils/FM';
import { findUniquePartitoins } from '../utils/KL';

/* ---------- Types ---------- */
export type Wire = {
  fromGateId: number;
  fromOutputIndex: number;
  toGateId: number;
  toInputIndex: number;
};

export type Cell = {
  id: string | number;
  name: string;
  outNets: number[];
  locked: boolean;
  partition: null | number;
  wires: Wire[];
  dv?: number;
  fixed?: boolean;
  area: number;
  type: 'NAND' | 'OR' | 'NOR';
};

export interface RoundEntry {
  cellId: string | number;
  cellName: string;
  gain: number;
  fromPartition: number | null;
  toPartition: number | null;
  timestamp: number;
}

export interface FMPartitionViewerProps {
  initialCells: Cell[];
  r?: number;
}

/* ---------- Layout constants ---------- */
const CANVAS_W = 900;
const CANVAS_H = 560;
const PAD = 60;
const MID_X = CANVAS_W / 2;
const NODE_R = 18;
const PARTITION_COLORS = ['#3b82f6', '#10b981'];
const UNASSIGNED_COLOR = '#94a3b8';

/* ---------- Main component ---------- */
const FMGraphPartitionViewer: React.FC<FMPartitionViewerProps> = ({
  initialCells,
  r = 0.375,
}) => {
  const [cells, setCells] = useState<Cell[]>(() => initialCells.map((c) => ({ ...c })));
  const [roundHistory, setRoundHistory] = useState<RoundEntry[]>([]);
  const [running, setRunning] = useState(false);
  const [currentGain, setCurrentGain] = useState(0);
  const [step, setStep] = useState(0);
  const [finalCells, setFinalCells] = useState<Cell[] | null>(null);

  // Live gain map keyed by cell id
  const [gainMap, setGainMap] = useState<Map<string | number, number>>(new Map());
  
  // Animated positions: id -> {x, y}. Persisted across renders.
  const positionsRef = useRef<Map<string | number, { x: number; y: number }>>(new Map());
  const [, forceRender] = useState(0);
  const partitions = findUniquePartitoins(cells);

  /* ---------- Layout helpers ---------- */
  const layoutForPartition = useCallback(
    (partition: number | null, index: number, total: number) => {
      // Split canvas into two vertical halves (P0 left, P1 right)
      // Unassigned goes to the middle strip.
      const usableH = CANVAS_H - PAD * 2;
      const rows = Math.max(total, 1);
      const step = usableH / Math.max(rows, 1);
      const y = PAD + step * (index + 0.5);

      let x: number;
      if (partition === 0) {
        const colW = MID_X - PAD;
        x = PAD + colW * 0.5;
      } else if (partition === 1) {
        const colW = CANVAS_W - MID_X - PAD;
        x = MID_X + colW * 0.5;
      } else {
        x = MID_X;
      }
      return { x, y };
    },
    []
  );

  // Recompute target positions whenever partitions change
  const targetPositions = useMemo(() => {
    const map = new Map<string | number, { x: number; y: number }>();
    const buckets: Record<string, Cell[]> = { '0': [], '1': [], 'null': [] };
    cells.forEach((c) => {
      const key = c.partition === partitions[0] ? '0' : c.partition === partitions[1] ? '1' : 'null';
      buckets[key].push(c);
    });

    (['0', '1', 'null'] as const).forEach((key) => {
      const list = buckets[key];
      list.forEach((c, i) => {
        const p = key === 'null' ? null : Number(key);
        map.set(c.id, layoutForPartition(p, i, list.length));
      });
    });
    return map;
  }, [cells, layoutForPartition]);

  // Animate positions toward targets using requestAnimationFrame
  useEffect(() => {
    let raf = 0;
    const animate = () => {
      let changed = false;
      const pos = positionsRef.current;
      for (const cell of cells) {
        const target = targetPositions.get(cell.id);
        if (!target) continue;
        const cur = pos.get(cell.id);
        if (!cur) {
          pos.set(cell.id, { ...target });
          changed = true;
          continue;
        }
        const dx = target.x - cur.x;
        const dy = target.y - cur.y;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
          if (dx !== 0 || dy !== 0) {
            cur.x = target.x;
            cur.y = target.y;
            changed = true;
          }
          continue;
        }
        cur.x += dx * 0.15;
        cur.y += dy * 0.15;
        changed = true;
      }
      if (changed) forceRender((n) => n + 1);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [cells, targetPositions]);

  /* ---------- Algorithm callbacks ---------- */
  const handleRoundGainsUpdate = useCallback((cell: Cell, gain: number) => {
    setGainMap((prev) => {
      const next = new Map(prev);
      next.set(cell.id, gain);
      return next;
    });
    // NOTE: This fires many times per round. We only want to append to
    // history when the *move* actually happens (onCellUpdate with new
    // partition). Here we just track the gain.
    setCurrentGain((prev) => prev + 0); // keep gain cumulative handled below
  }, []);

  const handleCellUpdate = useCallback((cell: Cell) => {
    setCells((prev) => {
      const idx = prev.findIndex((c) => c.id === cell.id);
      if (idx === -1) return prev;
      const old = prev[idx];
      const moved = old.partition !== cell.partition;
      const next = [...prev];
      next[idx] = { ...cell };
      if (moved) {
        setRoundHistory((h) => [
          ...h,
          {
            cellId: cell.id,
            cellName: cell.name,
            gain: gainMapRef.current.get(cell.id) ?? 0,
            fromPartition: old.partition,
            toPartition: cell.partition,
            timestamp: Date.now(),
          },
        ]);
        setStep((s) => s + 1);
      }
      return next;
    });
  }, []);

  const gainMapRef = useRef(gainMap);
  useEffect(() => {
    gainMapRef.current = gainMap;
  }, [gainMap]);

  const handleGainUpdate = useCallback((gain: number) => {
    setCurrentGain(gain);
  }, []);

  /* ---------- Run ---------- */
  const runAlgorithm = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setRoundHistory([]);
    setGainMap(new Map());
    setCurrentGain(0);
    setStep(0);
    setFinalCells(null);

    // Reset positions to a compact starting layout so animation is visible
    positionsRef.current = new Map();
    cells.forEach((c, i) => {
      positionsRef.current.set(c.id, {
        x: MID_X + ((i % 5) - 2) * 40,
        y: PAD + (i * 30) % (CANVAS_H - PAD * 2),
      });
    });

    // Small delay so UI can render the reset before starting
    await new Promise((res) => setTimeout(res, 100));

    const workingCells: Cell[] = initialCells.map((c) => ({
      ...c,
      wires: c.wires.map((w) => ({ ...w })),
      outNets: [...c.outNets],
    }));

    try {
      const result = await FM_algorithm(
        workingCells,
        r,
        handleRoundGainsUpdate,
        handleCellUpdate,
        handleGainUpdate
      );
      setFinalCells(result.map((c) => ({ ...c })));
      setCells(result.map((c) => ({ ...c })));
    } catch (err) {
      console.error('FS algorithm failed:', err);
    } finally {
      setRunning(false);
    }
  }, [
    running,
    initialCells,
    r,
    handleRoundGainsUpdate,
    handleCellUpdate,
    handleGainUpdate,
    cells,
  ]);

  const reset = useCallback(() => {
    setCells(initialCells.map((c) => ({ ...c })));
    setRoundHistory([]);
    setGainMap(new Map());
    setCurrentGain(0);
    setStep(0);
    setFinalCells(null);
    positionsRef.current = new Map();
    forceRender((n) => n + 1);
  }, [initialCells]);

  /* ---------- Derived data ---------- */
  const cutEdges = useMemo(() => computeCutEdges(cells), [cells]);


  const positions = positionsRef.current;

  /* ---------- Render ---------- */
  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h2 style={styles.title}>FM Partitioning — Graph View</h2>
        <div style={styles.controls}>
          <button onClick={runAlgorithm} disabled={running} style={styles.primaryBtn}>
            {running ? 'Running…' : 'Run Algorithm'}
          </button>
          <button onClick={reset} disabled={running} style={styles.secondaryBtn}>
            Reset
          </button>
          <Stat label="Step" value={step} />
          <Stat label="Gain" value={currentGain} />
          <Stat label="Cut Edges" value={cutEdges.length} />
        </div>
      </header>

      <div style={styles.graphCard}>
        <svg
          width="100%"
          height={CANVAS_H}
          viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
          style={{ display: 'block', background: '#f8fafc', borderRadius: 12 }}
        >
          {/* Partition background panels */}
          <rect
            x={PAD / 2}
            y={PAD / 2}
            width={MID_X - PAD}
            height={CANVAS_H - PAD}
            fill="#eff6ff"
            rx={12}
          />
          <rect
            x={MID_X + PAD / 2}
            y={PAD / 2}
            width={MID_X - PAD}
            height={CANVAS_H - PAD}
            fill="#ecfdf5"
            rx={12}
          />
          <text
            x={PAD + 8}
            y={PAD / 2 + 22}
            fontSize={14}
            fontWeight={700}
            fill="#1d4ed8"
          >
            Partition 0
          </text>
          <text
            x={MID_X + PAD / 2 + 8}
            y={PAD / 2 + 22}
            fontSize={14}
            fontWeight={700}
            fill="#047857"
          >
            Partition 1
          </text>

          {/* Edges */}
          <g>
            {cells.flatMap((cell) =>
              cell.wires.map((w, wi) => {
                const from = positions.get(w.fromGateId);
                const to = positions.get(w.toGateId);
                if (!from || !to) return null;
                const isCut = cutEdges.some(
                  (e) =>
                    e.from === w.fromGateId && e.to === w.toGateId
                );
                return (
                  <line
                    key={`${cell.id}-${wi}-${w.fromGateId}-${w.toGateId}`}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={isCut ? '#ef4444' : '#cbd5e1'}
                    strokeWidth={isCut ? 2 : 1.2}
                    strokeDasharray={isCut ? '0' : '0'}
                    opacity={isCut ? 0.9 : 0.6}
                  />
                );
              })
            )}
          </g>

          {/* Nodes */}
          <g>
            {cells.map((cell) => {
              const p = positions.get(cell.id);
              if (!p) return null;
              const color =
                cell.partition === partitions[0]
                  ? PARTITION_COLORS[0]
                  : cell.partition === partitions[1]
                  ? PARTITION_COLORS[1]
                  : UNASSIGNED_COLOR;
              const gain = gainMap.get(cell.id);
              return (
                <g key={String(cell.id)}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={NODE_R}
                    fill="white"
                    stroke={color}
                    strokeWidth={3}
                  />
                  <text
                    x={p.x}
                    y={p.y + 4}
                    textAnchor="middle"
                    fontSize={10}
                    fontWeight={700}
                    fill="#0f172a"
                  >
                    {cell.name.length > 4 ? cell.name.slice(0, 4) : cell.name}
                  </text>
                  {cell.locked && (
                    <text x={p.x + NODE_R - 2} y={p.y - NODE_R + 2} fontSize={10}>
                      🔒
                    </text>
                  )}
                  {gain != null && (
                    <text
                      x={p.x}
                      y={p.y + NODE_R + 12}
                      textAnchor="middle"
                      fontSize={9}
                      fontWeight={700}
                      fill={gain > 0 ? '#16a34a' : gain < 0 ? '#dc2626' : '#64748b'}
                    >
                      {gain > 0 ? `+${gain}` : gain}
                    </text>
                  )}
                </g>
              );
            })}
          </g>

          {/* Legend */}
          <g transform={`translate(${PAD / 2 + 8}, ${CANVAS_H - 26})`}>
            <circle cx={6} cy={0} r={6} fill="white" stroke={PARTITION_COLORS[0]} strokeWidth={2} />
            <text x={18} y={4} fontSize={11} fill="#475569">P0</text>
            <circle cx={54} cy={0} r={6} fill="white" stroke={PARTITION_COLORS[1]} strokeWidth={2} />
            <text x={66} y={4} fontSize={11} fill="#475569">P1</text>
            <line x1={100} y1={0} x2={124} y2={0} stroke="#ef4444" strokeWidth={2} />
            <text x={132} y={4} fontSize={11} fill="#475569">Cut edge</text>
          </g>
        </svg>
      </div>

      {/* Moving table */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Moving Table</h3>
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>#</th>
                <th style={styles.th}>Cell</th>
                <th style={styles.th}>Gain</th>
                <th style={styles.th}>From</th>
                <th style={styles.th}>To</th>
              </tr>
            </thead>
            <tbody>
              {roundHistory.length === 0 ? (
                <tr>
                  <td colSpan={5} style={styles.emptyCell}>
                    No moves yet.
                  </td>
                </tr>
              ) : (
                roundHistory.map((h, i) => (
                  <tr key={i}>
                    <td style={styles.td}>{i + 1}</td>
                    <td style={styles.td}>{h.cellName}</td>
                    <td
                      style={{
                        ...styles.td,
                        fontWeight: 700,
                        color: h.gain > 0 ? '#16a34a' : h.gain < 0 ? '#dc2626' : '#475569',
                      }}
                    >
                      {h.gain > 0 ? `+${h.gain}` : h.gain}
                    </td>
                    <td style={styles.td}>{formatPartition(h.fromPartition)}</td>
                    <td style={styles.td}>{formatPartition(h.toPartition)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Final cut size */}
      {finalCells && (
        <div style={styles.finalBanner}>
          <div>
            <div style={styles.finalLabel}>Final Cut Size</div>
            <div style={styles.finalValue}>{computeCutEdges(finalCells).length}</div>
          </div>
          <div>
            <div style={styles.finalLabel}>Partition 0</div>
            <div style={styles.finalValue}>
              {finalCells.filter((c) => c.partition === partitions[0]).length}
            </div>
          </div>
          <div>
            <div style={styles.finalLabel}>Partition 1</div>
            <div style={styles.finalValue}>
              {finalCells.filter((c) => c.partition === partitions[1]).length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------- Helpers ---------- */
function formatPartition(p: number | null): string {
  if (p === 0) return 'P0';
  if (p === 1) return 'P1';
  return '—';
}

interface CutEdge {
  from: string | number;
  to: string | number;
}

function computeCutEdges(cells: Cell[]): CutEdge[] {
  const partitionById = new Map<string | number, number | null>();
  cells.forEach((c) => partitionById.set(c.id, c.partition));

  const seen = new Set<string>();
  const cuts: CutEdge[] = [];

  for (const cell of cells) {
    for (const w of cell.wires) {
      const key = `${w.fromGateId}->${w.toGateId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const pFrom = partitionById.get(w.fromGateId);
      const pTo = partitionById.get(w.toGateId);
      if (pFrom != null && pTo != null && pFrom !== pTo) {
        cuts.push({ from: w.fromGateId, to: w.toGateId });
      }
    }
  }
  return cuts;
}

/* ---------- Small components ---------- */
const Stat: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div style={styles.statBox}>
    <span style={styles.statLabel}>{label}</span>
    <span style={styles.statValue}>{value}</span>
  </div>
);

/* ---------- Styles ---------- */
const styles: Record<string, React.CSSProperties> = {
  container: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    padding: 24,
    maxWidth: 1100,
    margin: '0 auto',
    color: '#0f172a',
    background: '#f8fafc',
    minHeight: '100vh',
  },
  header: { display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 20 },
  title: { margin: 0, fontSize: 24, fontWeight: 700 },
  controls: { display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' },
  primaryBtn: {
    padding: '10px 20px', fontSize: 14, fontWeight: 600, color: 'white',
    background: '#2563eb', border: 'none', borderRadius: 8, cursor: 'pointer',
  },
  secondaryBtn: {
    padding: '10px 20px', fontSize: 14, fontWeight: 600, color: '#1e293b',
    background: '#e2e8f0', border: 'none', borderRadius: 8, cursor: 'pointer',
  },
  statBox: {
    display: 'flex', flexDirection: 'column', padding: '8px 16px',
    background: 'white', borderRadius: 8, border: '1px solid #e2e8f0', minWidth: 90,
  },
  statLabel: { fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 600 },
  statValue: { fontSize: 20, fontWeight: 700 },
  graphCard: {
    background: 'white', borderRadius: 12, padding: 12,
    border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    marginBottom: 24,
  },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: 700, marginBottom: 12, color: '#334155' },
  tableWrap: {
    background: 'white', borderRadius: 12, border: '1px solid #e2e8f0',
    overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    maxHeight: 300, overflowY: 'auto',
  },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  th: {
    textAlign: 'left', padding: '10px 14px', background: '#f8fafc',
    borderBottom: '1px solid #e2e8f0', fontWeight: 700, color: '#475569',
    fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5,
    position: 'sticky', top: 0,
  },
  td: { padding: '10px 14px', borderBottom: '1px solid #f1f5f9', color: '#1e293b' },
  emptyCell: { padding: 24, textAlign: 'center', color: '#94a3b8', fontStyle: 'italic' },
  finalBanner: {
    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16,
    background: '#1e293b', borderRadius: 12, padding: 20, color: 'white',
  },
  finalLabel: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, opacity: 0.7 },
  finalValue: { fontSize: 32, fontWeight: 800 },
};

export default FMGraphPartitionViewer;