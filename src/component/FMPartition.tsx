import React, { useState, useCallback, useRef, useMemo } from 'react';
import type { Cell } from '../utils/types';
import { FM_algorithm } from '../utils/FM';
import { findUniquePartitoins } from '../utils/KL';


// Round history entry
export interface RoundEntry {
    cellId: string | number;
    cellName: string;
    gain: number;
    fromPartition: number;
    toPartition: number;
    timestamp: number;
}

// Gain table entry for each cell
export interface GainTableEntry {
    cellId: string | number;
    cellName: string;
    gain: number;
    locked: boolean;
    partition: number | null;
}

export interface FMPartitionViewerProps {
    initialCells: Cell[];
    r?: number;
    // The FS algorithm function passed in
    fsAlgorithm: (
        cells: Cell[],
        r: number,
        onRoundGainsUpdate: (cellItem: Cell, gain: number) => void,
        onCellUpdate: (cell: Cell) => void,
        onGainUpdate: (gain: number) => void
    ) => Cell[];
}

const FMPartitionViewer: React.FC<FMPartitionViewerProps> = ({
    initialCells,
    r = 0.375,
}) => {
    const [cells, setCells] = useState<Cell[]>(() => initialCells.map((c) => ({ ...c })));
    const [gainTable, setGainTable] = useState<Map<string | number, GainTableEntry>>(new Map());
    const [roundHistory, setRoundHistory] = useState<RoundEntry[]>([]);
    const [running, setRunning] = useState(false);
    const [currentGain, setCurrentGain] = useState<number>(0);
    const [finalCells, setFinalCells] = useState<Cell[] | null>(null);
    const [step, setStep] = useState<number>(0);

    // Use refs to avoid stale closures during async algorithm execution
    const gainTableRef = useRef(gainTable);
    const historyRef = useRef<RoundEntry[]>(roundHistory);
    const stepRef = useRef(step);

    const syncGainTable = useCallback((map: Map<string | number, GainTableEntry>) => {
        gainTableRef.current = map;
        setGainTable(new Map(map));
    }, []);

    const syncHistory = useCallback((hist: RoundEntry[]) => {
        historyRef.current = hist;
        setRoundHistory([...hist]);
    }, []);

    // Callback: fired whenever a round gain is computed for a cell
    const handleRoundGainsUpdate = useCallback(
        (cellItem: Cell, gain: number) => {
            const map = new Map(gainTableRef.current);
            map.set(cellItem.id, {
                cellId: cellItem.id,
                cellName: cellItem.name,
                gain,
                locked: cellItem.locked,
                partition: cellItem.partition,
            });
            syncGainTable(map);
        },
        [syncGainTable]
    );

    // Callback: fired whenever a cell is updated (e.g. partition changed / locked)
    const handleCellUpdate = useCallback(
        (cell: Cell) => {
            setCells((prev) => {
                const idx = prev.findIndex((c) => c.id === cell.id);
                if (idx === -1) return prev;
                const next = [...prev];
                next[idx] = { ...cell };
                return next;
            });
        },
        []
    );

    // Callback: fired whenever the cumulative gain changes
    const handleGainUpdate = useCallback((gain: number) => {
        setCurrentGain(gain);
    }, []);

    // Wrap algorithm so we can record a "step" each time it mutates the UI
    const runAlgorithm = useCallback(async () => {
        if (running) return;
        setRunning(true);
        setFinalCells(null);
        setRoundHistory([]);
        historyRef.current = [];
        gainTableRef.current = new Map();
        setGainTable(new Map());
        setCurrentGain(0);
        setStep(0);
        stepRef.current = 0;

        const workingCells: Cell[] = initialCells.map((c) => ({
            ...c,
            wires: c.wires.map((w) => ({ ...w })),
            outNets: [...c.outNets],
        }));

        // Small delay so the UI shows the "running" state before sync work
        await new Promise((res) => setTimeout(res, 50));

        const wrappedRoundGains = (cellItem: Cell, gain: number) => {
            handleRoundGainsUpdate(cellItem, gain);
            // Record a step for each round gain computed
            const entry: RoundEntry = {
                cellId: cellItem.id,
                cellName: cellItem.name,
                gain,
                fromPartition: cellItem.partition ?? -1,
                toPartition: -1,
                timestamp: Date.now(),
            };
            syncHistory([...historyRef.current, entry]);
            stepRef.current += 1;
            setStep(stepRef.current);
        };

        const wrappedCellUpdate = (cell: Cell) => {
            handleCellUpdate(cell);
            // Update the history entry for this cell to reflect partition move
            const hist = [...historyRef.current];
            const lastIdx = [...hist]
                .reverse()
                .findIndex((h) => h.cellId === cell.id);
            if (lastIdx !== -1) {
                const realIdx = hist.length - 1 - lastIdx;
                hist[realIdx] = {
                    ...hist[realIdx],
                    toPartition: cell.partition ?? -1,
                    fromPartition:
                        hist[realIdx].fromPartition !== -1
                            ? hist[realIdx].fromPartition
                            : (cell.partition ?? -1),
                };
                syncHistory(hist);
            }
            stepRef.current += 1;
            setStep(stepRef.current);
        };

        const wrappedGainUpdate = (gain: number) => {
            handleGainUpdate(gain);
        };

        try {
            const result = await FM_algorithm(
                workingCells,
                r,
                wrappedRoundGains,
                wrappedCellUpdate,
                wrappedGainUpdate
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
        syncHistory,
    ]);

    const reset = useCallback(() => {
        setCells(initialCells.map((c) => ({ ...c })));
        setGainTable(new Map());
        setRoundHistory([]);
        historyRef.current = [];
        gainTableRef.current = new Map();
        setFinalCells(null);
        setCurrentGain(0);
        setStep(0);
        stepRef.current = 0;
    }, [initialCells]);

    const partitions = useMemo(() => findUniquePartitoins(cells), []);

    const partitionA = cells.filter((c) => c.partition === partitions[0]);
    const partitionB = cells.filter((c) => c.partition === partitions[1]);


    const cutSize = computeCutSize(cells);

    return (
        <div style={styles.container}>
            <header style={styles.header}>
                <h2 style={styles.title}>FM Partitioning Process Viewer</h2>
                <div style={styles.controls}>
                    <button onClick={runAlgorithm} disabled={running} style={styles.primaryBtn}>
                        {running ? 'Running…' : 'Run Algorithm'}
                    </button>
                    <button onClick={reset} disabled={running} style={styles.secondaryBtn}>
                        Reset
                    </button>
                    <div style={styles.statBox}>
                        <span style={styles.statLabel}>Step</span>
                        <span style={styles.statValue}>{step}</span>
                    </div>
                    <div style={styles.statBox}>
                        <span style={styles.statLabel}>Cumulative Gain</span>
                        <span style={styles.statValue}>{currentGain}</span>
                    </div>
                    <div style={styles.statBox}>
                        <span style={styles.statLabel}>Cut Size</span>
                        <span style={styles.statValue}>{cutSize}</span>
                    </div>
                </div>
            </header>

            {/* Partitions */}
            <section style={styles.section}>
                <h3 style={styles.sectionTitle}>Partitions</h3>
                <div style={styles.partitionsGrid}>
                    <PartitionBox title="Partition 0" cells={partitionA} color="#3b82f6" />
                    <PartitionBox title="Partition 1" cells={partitionB} color="#10b981" />
                </div>
            </section>

            {/* Gain table */}
            <section style={styles.section}>
                <h3 style={styles.sectionTitle}>Round Gain Table</h3>
                <div style={styles.tableWrap}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Cell</th>
                                <th style={styles.th}>Partition</th>
                                <th style={styles.th}>Gain</th>
                                <th style={styles.th}>Locked</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Array.from(gainTable.values()).length === 0 ? (
                                <tr>
                                    <td colSpan={4} style={styles.emptyCell}>
                                        No gain data yet — run the algorithm.
                                    </td>
                                </tr>
                            ) : (
                                Array.from(gainTable.values())
                                    .sort((a, b) => b.gain - a.gain)
                                    .map((g) => (
                                        <tr key={String(g.cellId)}>
                                            <td style={styles.td}>{g.cellName}</td>
                                            <td style={styles.td}>
                                                <PartitionBadge partition={g.partition} />
                                            </td>
                                            <td
                                                style={{
                                                    ...styles.td,
                                                    ...styles.gainCell,
                                                    color:
                                                        g.gain > 0 ? '#16a34a' : g.gain < 0 ? '#dc2626' : '#475569',
                                                }}
                                            >
                                                {g.gain > 0 ? `+${g.gain}` : g.gain}
                                            </td>
                                            <td style={styles.td}>{g.locked ? '🔒' : '—'}</td>
                                        </tr>
                                    ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Moving table */}
            <section style={styles.section}>
                <h3 style={styles.sectionTitle}>Moving Table (History)</h3>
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
                                        No moves recorded yet.
                                    </td>
                                </tr>
                            ) : (
                                roundHistory.map((h, i) => (
                                    <tr key={`${h.cellId}-${i}`}>
                                        <td style={styles.td}>{i + 1}</td>
                                        <td style={styles.td}>{h.cellName}</td>
                                        <td
                                            style={{
                                                ...styles.td,
                                                ...styles.gainCell,
                                                color: h.gain > 0 ? '#16a34a' : h.gain < 0 ? '#dc2626' : '#475569',
                                            }}
                                        >
                                            {h.gain > 0 ? `+${h.gain}` : h.gain}
                                        </td>
                                        <td style={styles.td}>
                                            <PartitionBadge partition={h.fromPartition} />
                                        </td>
                                        <td style={styles.td}>
                                            <PartitionBadge partition={h.toPartition} />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Final partition */}
            <section style={styles.section}>
                <h3 style={styles.sectionTitle}>Final Partition</h3>
                {finalCells ? (
                    <div style={styles.finalGrid}>
                        <FinalPartitionBox
                            title="Final Partition 0"
                            cells={finalCells.filter((c) => c.partition === partitions[0])}
                            color="#3b82f6"
                        />
                        <FinalPartitionBox
                            title="Final Partition 1"
                            cells={finalCells.filter((c) => c.partition === partitions[1])}
                            color="#10b981"
                        />
                        <div style={styles.statCard}>
                            <div style={styles.statCardLabel}>Final Cut Size</div>
                            <div style={styles.statCardValue}>{computeCutSize(finalCells)}</div>
                        </div>
                    </div>
                ) : (
                    <div style={styles.emptyState}>Final partition will appear after the algorithm finishes.</div>
                )}
            </section>
        </div>
    );
};

/* ---------- Subcomponents ---------- */

const PartitionBox: React.FC<{ title: string; cells: Cell[]; color: string }> = ({
    title,
    cells,
    color,
}) => (
    <div style={{ ...styles.partitionBox, borderTop: `4px solid ${color}` }}>
        <div style={styles.partitionHeader}>
            <span style={{ ...styles.partitionTitle, color }}>{title}</span>
            <span style={styles.countBadge}>{cells.length}</span>
        </div>
        <div style={styles.cellList}>
            {cells.length === 0 ? (
                <span style={styles.muted}>Empty</span>
            ) : (
                cells.map((c) => (
                    <div
                        key={String(c.id)}
                        style={{ ...styles.cellChip, borderColor: color, opacity: c.locked ? 0.6 : 1 }}
                    >
                        <span style={styles.cellName}>{c.name}</span>
                    </div>
                ))
            )}
        </div>
    </div>
);

const FinalPartitionBox: React.FC<{ title: string; cells: Cell[]; color: string }> = ({
    title,
    cells,
    color,
}) => (
    <div style={{ ...styles.finalBox, borderTop: `4px solid ${color}` }}>
        <div style={styles.partitionHeader}>
            <span style={{ ...styles.partitionTitle, color }}>{title}</span>
            <span style={styles.countBadge}>{cells.length}</span>
        </div>
        <div style={styles.cellList}>
            {cells.map((c) => (
                <div key={String(c.id)} style={{ ...styles.cellChip, borderColor: color }}>
                    {c.name}
                </div>
            ))}
        </div>
    </div>
);

const PartitionBadge: React.FC<{ partition: number | null }> = ({ partition }) => {
    if (partition === 0) {
        return <span style={{ ...styles.badge, background: '#dbeafe', color: '#1d4ed8' }}>P0</span>;
    }
    if (partition === 1) {
        return <span style={{ ...styles.badge, background: '#d1fae5', color: '#047857' }}>P1</span>;
    }
    return <span style={{ ...styles.badge, background: '#e2e8f0', color: '#475569' }}>—</span>;
};

/* ---------- Helpers ---------- */

function computeCutSize(cells: Cell[]): number {
    const partitionById = new Map<string | number, number | null>();
    cells.forEach((c) => partitionById.set(c.id, c.partition));

    let cut = 0;
    const seen = new Set<string>();

    for (const cell of cells) {
        for (const w of cell.wires) {
            const from = w.fromGateId;
            const to = w.toGateId;
            const key = `${from}->${to}:${w.fromOutputIndex}:${w.toInputIndex}`;
            if (seen.has(key)) continue;
            seen.add(key);
            const pFrom = partitionById.get(from);
            const pTo = partitionById.get(to);
            if (pFrom != null && pTo != null && pFrom !== pTo) {
                cut += 1;
            }
        }
    }
    return cut;
}

/* ---------- Styles ---------- */

const styles: Record<string, React.CSSProperties> = {
    container: {
        fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
        padding: 24,
        maxWidth: 1280,
        margin: '0 auto',
        color: '#0f172a',
        background: '#f8fafc',
        minHeight: '100vh',
    },
    header: {
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        marginBottom: 24,
    },
    title: { margin: 0, fontSize: 24, fontWeight: 700 },
    controls: {
        display: 'flex',
        gap: 12,
        flexWrap: 'wrap',
        alignItems: 'center',
    },
    primaryBtn: {
        padding: '10px 20px',
        fontSize: 14,
        fontWeight: 600,
        color: 'white',
        background: '#2563eb',
        border: 'none',
        borderRadius: 8,
        cursor: 'pointer',
    },
    secondaryBtn: {
        padding: '10px 20px',
        fontSize: 14,
        fontWeight: 600,
        color: '#1e293b',
        background: '#e2e8f0',
        border: 'none',
        borderRadius: 8,
        cursor: 'pointer',
    },
    statBox: {
        display: 'flex',
        flexDirection: 'column',
        padding: '8px 16px',
        background: 'white',
        borderRadius: 8,
        border: '1px solid #e2e8f0',
        minWidth: 90,
    },
    statLabel: { fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 600 },
    statValue: { fontSize: 20, fontWeight: 700, color: '#0f172a' },
    section: { marginBottom: 32 },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 700,
        marginBottom: 12,
        color: '#334155',
    },
    partitionsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: 16,
    },
    partitionBox: {
        background: 'white',
        borderRadius: 12,
        padding: 16,
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        minHeight: 140,
    },
    partitionHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    partitionTitle: { fontSize: 14, fontWeight: 700 },
    countBadge: {
        fontSize: 12,
        fontWeight: 600,
        padding: '2px 10px',
        background: '#f1f5f9',
        borderRadius: 999,
        color: '#475569',
    },
    cellList: { display: 'flex', flexWrap: 'wrap', gap: 8 },
    cellChip: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 10px',
        background: 'white',
        border: '1.5px solid',
        borderRadius: 6,
        fontSize: 12,
        fontWeight: 500,
    },
    cellName: { fontWeight: 600 },
    lockIcon: { fontSize: 10 },
    muted: { color: '#94a3b8', fontSize: 13, fontStyle: 'italic' },
    tableWrap: {
        background: 'white',
        borderRadius: 12,
        border: '1px solid #e2e8f0',
        overflow: 'hidden',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        maxHeight: 320,
        overflowY: 'auto',
    },
    table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
    th: {
        textAlign: 'left',
        padding: '10px 14px',
        background: '#f8fafc',
        borderBottom: '1px solid #e2e8f0',
        fontWeight: 700,
        color: '#475569',
        fontSize: 12,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        position: 'sticky',
        top: 0,
    },
    td: {
        padding: '10px 14px',
        borderBottom: '1px solid #f1f5f9',
        color: '#1e293b',
    },
    gainCell: { fontWeight: 700, fontVariantNumeric: 'tabular-nums' },
    emptyCell: {
        padding: '24px',
        textAlign: 'center',
        color: '#94a3b8',
        fontStyle: 'italic',
    },
    badge: {
        display: 'inline-block',
        padding: '2px 10px',
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 700,
    },
    finalGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: 16,
    },
    finalBox: {
        background: 'white',
        borderRadius: 12,
        padding: 16,
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    },
    statCard: {
        background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
        borderRadius: 12,
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        color: 'white',
    },
    statCardLabel: {
        fontSize: 12,
        textTransform: 'uppercase',
        letterSpacing: 1,
        opacity: 0.8,
        marginBottom: 8,
    },
    statCardValue: { fontSize: 40, fontWeight: 800 },
    emptyState: {
        padding: 32,
        textAlign: 'center',
        background: 'white',
        borderRadius: 12,
        border: '1px dashed #cbd5e1',
        color: '#94a3b8',
        fontStyle: 'italic',
    },
};

export default FMPartitionViewer;