import { useState, useEffect, useRef } from 'react';

import type { Cell, Wire } from '../utils/types';
import { seedGrowth } from '../utils/seedGrowth';
import KLVisualizer from './KLDisplay';
import { findNodeDV } from '../utils/KL';

export const cloneCells = (cells: Cell[]) =>
    cells.map((c) => ({ ...c, outNets: [...c.outNets], locked: false, partition: null }));

const SeedGrowthVisualizer = ({
    initialCells = [] as Cell[],
    handleBackToCanvas,
    wires,
}: {
    wires: Wire[],
    initialCells: Cell[],
    handleBackToCanvas: () => void
}) => {

    const [cells, setCells] = useState<Cell[]>(() => cloneCells(initialCells));
    const [isRunning, setIsRunning] = useState(false);
    const [klCells, setKlCells] = useState<Cell[] | null>(null);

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

    const runMockAlgorithm = async () => {
        let result = await seedGrowth([...initialCells], 4, partition);
        result = result.map(item => ({ ...item, dv: findNodeDV(item, result) }));
        setKlCells(result);
    };

    if (klCells) {
        return <KLVisualizer initialCells={klCells} />
    }

    return (
        <div className="sgv-container">

            <div className="sgv-visualizer">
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
            <div className="sgv-controls">
                <button
                    className="sgv-button-2"
                    onClick={handleBackToCanvas}
                    disabled={isRunning}
                >
                    Back
                </button>
                <button
                    className="sgv-button"
                    onClick={runMockAlgorithm}
                    disabled={isRunning}
                >
                    {isRunning ? 'Running...' : 'Run Algorithm'}
                </button>
            </div>
        </div >
    );
};

export default SeedGrowthVisualizer;