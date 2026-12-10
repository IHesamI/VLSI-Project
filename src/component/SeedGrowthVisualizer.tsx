import { useState, useEffect, useRef } from 'react';

import type { Cell, Wire } from '../utils/types';
import { seedGrowth } from '../utils/seedGrowth';
import KLVisualizer from './KLDisplay';
import { findNodeDV } from '../utils/KL';
import FMGraphPartitionViewer from './FMPartition';
import { wait } from '../utils/GateUtils';

type CellsGain = {
    id: string;
    gain: number;
    cell: Cell;
};

export const cloneCells = (cells: Cell[]) =>
    cells.map((c) => ({ ...c, outNets: [...c.outNets], locked: false, partition: null }));

const SeedGrowthVisualizer = ({
    initialCells = [] as Cell[],
    handleBackToCanvas,
}: {
    wires: Wire[],
    initialCells: Cell[],
    handleBackToCanvas: () => void
}) => {

    const [cells, setCells] = useState<Cell[]>(() => cloneCells(initialCells));
    const [isRunning, setIsRunning] = useState(false);
    const [partitionedCells, setPartitionedCells] = useState<Cell[] | null>(null);
    const [gains, setGains] = useState<CellsGain[]>([]);

    const [fmCells, setFmCells] = useState<Cell[] | null>(null);
    const [klCells, setKlCells] = useState<Cell[] | null>(null);

    const [continueController, setContinueController] = useState<(() => void) | null>(null);

    const intervalRef = useRef(null);
    const initialCellsRef = useRef(initialCells);

    useEffect(() => {
        initialCellsRef.current = initialCells;
    }, [initialCells]);

    const partition = (updatedCell: Cell) => {
        setCells((prev) =>
            prev.map((cell) => {
                if (cell.id === updatedCell.id) {
                    return { ...cell, partition: updatedCell.partition, locked: true };
                }
                return cell;
            })
        );
    };

    useEffect(() => {
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, []);

    const handleSGEvents = (event: "gain_update" | 'cell_updated' | 'stop_process', payload: any) => {
        switch (event) {
            case 'cell_updated': {
                partition(payload as Cell)
                setGains([]);
                setContinueController(null);
                break;
            }
            case 'gain_update': {
                setGains(prev => [...prev, payload]);
                break;
            }
            case 'stop_process': {
                console.error(payload)
                setContinueController(() => payload);
            }
        }
    }

    const runSGAlgorithm = async () => {
        setIsRunning(true);
        let result = await seedGrowth([...initialCells], 4, handleSGEvents);
        result = result.map(item => ({ ...item, dv: findNodeDV(item, result), locked:false }));
        setIsRunning(false);
        setPartitionedCells(result)
    };


    if (fmCells) {
        return <FMGraphPartitionViewer initialCells={fmCells} />
    }

    if (klCells) {
        return <KLVisualizer initialCells={klCells} />
    }

    return (
        <div className="sgv-container">
            <div style={{ display: 'flex', flexDirection: 'row', gap: 100 }}>
                <div className="sgv-visualizer" style={{ height: 'fit-content' }}>
                    {cells.map((cell: Cell) => (
                        <div
                            key={cell.name}
                            className={
                                'sgv-cell' +
                                (cell.locked ? ' sgv-cell--locked' : '') +
                                (cell.partition !== null ? ` sgv-partition-${cell.partition}` : '')
                            }
                        >
                            <span className="sgv-cell-name">{cell.name}</span>
                            <div className="sgv-nets">
                                {cell.outNets.map((net) => (
                                    <span key={net} className="sgv-net">
                                        {net}
                                    </span>
                                ))}
                            </div>
                            {cell.locked && <span className="sgv-lock">🔒</span>}
                        </div>
                    ))}
                </div>
                <div>
                    <div className="sgv-gains-section">
                        <h3 className="sgv-gains-title">Cell Gains</h3>
                        <table className="sgv-gains-table">
                            <thead>
                                <tr>
                                    <th>Cell</th>
                                    <th>Out Nets</th>
                                    <th>Gain</th>
                                </tr>
                            </thead>
                            <tbody>
                                {gains.length > 0 && gains.map((g: CellsGain, idx) => {
                                    return (
                                        <tr key={`${g.id}-${idx}`}>
                                            <td className="sgv-gains-cell-name">
                                                <div style={{ color: 'black' }}>{g.id}</div>
                                            </td>
                                            <td>
                                                <div className="sgv-nets">
                                                    {(g.cell?.outNets ?? []).map((net) => (
                                                        <span key={net} className="sgv-net">{net}</span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td>
                                                <span
                                                    className={
                                                        'sgv-gain-round' +
                                                        (g.gain > 0 ? ' sgv-gain-round--positive' :
                                                            g.gain < 0 ? ' sgv-gain-round--negative' : '')
                                                    }
                                                    title={`Gain: ${g.gain}`}
                                                >
                                                    {g.gain > 0 ? `+${g.gain}` : g.gain}
                                                </span>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Gains table */}

            <div className="sgv-controls">
                {continueController && <button onClick={() => continueController()} className='sgv-continue-button'>
                    Continue
                </button>}
                <button
                    className="sgv-button-2"
                    onClick={handleBackToCanvas}
                >
                    Back
                </button>
               
                {partitionedCells ? <>
                    <button
                        className="sgv-button"
                        onClick={()=>setKlCells(partitionedCells)}
                    >
                        KL Alg
                    </button>
                    <button
                        className="sgv-button"
                        onClick={()=>setFmCells(partitionedCells)}
                    >
                        FM Alg
                    </button>
                </>: <button
                    className="sgv-button"
                    onClick={runSGAlgorithm}
                    disabled={isRunning}
                >
                    {isRunning ? 'Running...' : 'Run SG Algorithm'}
                </button>}

            </div>
        </div >
    );
};

export default SeedGrowthVisualizer;