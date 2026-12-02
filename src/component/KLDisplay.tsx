
import { getMockSG, getMockSG2 } from "../mock/sgdata.ts";



// TODO's
// #ff231f : TODO
// #1fff31 : Complete

//  Iterate to find best new cell
// #1fff31 - Find each node DV ==> Need Test
// #1fff31 - Find pairs g
// #1fff31 - find best G

import { useState, useEffect, useMemo } from 'react';

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';

import { eventManager } from "../utils/eventManager.ts";
import type { Cell } from "../utils/types.ts";
import { klAlgorithm, onlyUnique } from "../utils/KL.ts";

type pairData = { deltaG: number, node: Cell, node2: Cell };
const KLVisualizer = ({ initialCells = [], }: {
    initialCells: Cell[];
}) => {
    const [cells, setCells] = useState(initialCells);
    const [roundPairs, setRoundPairs] = useState<pairData[]>([]); // pairs per round
    const [gValues, setGValues] = useState<{
        round: number,
        greateG: number, littleG: number
    }[]>([]); // track max G per round
    const [swapLog, setSwapLog] = useState<{
        round: number,
        greateG: number, littleG: number, cell1: Cell, cell2: Cell
    }[]>([]); // swap history

    useEffect(() => {
        if (!eventManager) return;

        const handlePairCreated = (data: pairData) => {
            const { deltaG, node, node2 } = data;

            setRoundPairs(prev => {
                return [...prev, { deltaG, node, node2 }];
            });
        };

        const handleMaxGSelected = (data: {
            greateG: number, littleG: number, cell1: Cell, cell2: Cell,
        }) => {
            const { greateG, littleG, cell1, cell2 } = data;
            setGValues((prev) => [
                ...prev,
                {
                    round: prev.length + 1,
                    greateG,
                    littleG,
                },
            ]);
            setSwapLog((prev) => [
                ...prev,
                {
                    round: prev.length + 1,
                    cell1,
                    cell2,
                    greateG,
                    littleG,
                },
            ]);
            setRoundPairs([]);
            setCells((prev) =>
                prev.map((c) => {
                    if (c.id === cell1?.id) return { ...c, partition: cell1.partition };
                    if (c.id === cell2?.id) return { ...c, partition: cell2.partition };
                    return c;
                })
            );
        };

        eventManager.on('kl_pair_created', handlePairCreated);
        eventManager.on('klMaxGSelected', handleMaxGSelected);

        return () => {
            if (eventManager.off) {
                eventManager.off('kl_pair_created', handlePairCreated);
                eventManager.off('klMaxGSelected', handleMaxGSelected);
            }
        };
    }, [eventManager]);


    const uniquePartitions = useMemo(() => cells.map(item => item.partition).filter(onlyUnique), []);

    const partition0 = useMemo(
        () => cells.filter((c) => c.partition === uniquePartitions[0]),
        [cells]
    );
    const partition1 = useMemo(
        () => cells.filter((c) => c.partition === uniquePartitions[1]),
        [cells]
    );

    // Custom Cell rendering
    const CellBox = ({ cell, onClick }: { cell: Cell, onClick?: () => void }) => {
        const isSwapped = swapLog.some(
            (s: { cell1: Cell, cell2: Cell }) => s.cell1?.id === cell.id || s.cell2?.id === cell.id
        );
        return (
            <div
                onClick={onClick}
                style={{
                    display: 'inline-flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '8px 12px',
                    margin: '4px',
                    minWidth: 60,
                    minHeight: 50,
                    borderRadius: 8,
                    border: cell.locked ? '2px solid #ef4444' : '2px solid #3b82f6',
                    background: cell.partition === 0 ? '#dbeafe' : '#fce7f3',
                    color: '#1f2937',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'all 0.2s',
                    boxShadow: isSwapped ? '0 0 0 3px #fbbf24' : 'none',
                }
                }
                title={`ID: ${cell.id}\nOutNets: ${cell.outNets?.join(', ')}\nLocked: ${cell.locked}\nPartition: ${cell.partition}`
                }
            >
                <span>{cell.name || cell.id} </span>
                {
                    cell.dv !== undefined && (
                        <span style={{ fontSize: 10, color: '#6b7280' }}>
                            Dv: {cell.dv}
                        </span>
                    )
                }

            </div>
        );
    };

    return (
        <div style={{ flex:1, fontFamily: 'system-ui, sans-serif', display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
            <div>
                <h2 style={{ marginBottom: 12 }}> KL Algorithm Visualization </h2>
                <button
                    onClick={(e) => {
                        (e.target as HTMLButtonElement).disabled = true;
                        klAlgorithm(partition0, partition1);
                    }}>
                    Click
                </button>
                <div
                    style={
                        {
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 16,
                            marginBottom: 24,
                        }
                    }
                >
                    <div
                        style={
                            {
                                border: '2px dashed #3b82f6',
                                borderRadius: 12,
                                padding: 12,
                                background: '#eff6ff',
                                minHeight: 120,
                            }
                        }
                    >
                        <h3 style={{ marginTop: 0, color: '#1e40af' }}>
                            Partition A({partition0.length} cells)
                        </h3>
                        < div style={{ display: 'flex', flexWrap: 'wrap' }}>
                            {
                                partition0.map((cell) => (
                                    <CellBox key={cell.id} cell={cell} />
                                ))
                            }
                        </div>
                    </div>

                    < div
                        style={{
                            border: '2px dashed #db2777',
                            borderRadius: 12,
                            padding: 12,
                            background: '#fdf2f8',
                            minHeight: 120,
                        }}
                    >
                        <h3 style={{ marginTop: 0, color: '#9d174d' }}>
                            Partition B({partition1.length} cells)
                        </h3>
                        < div style={{ display: 'flex', flexWrap: 'wrap' }}>
                            {
                                partition1.map((cell) => (
                                    <CellBox key={cell.id} cell={cell} />
                                ))
                            }
                        </div>
                    </div>
                </div>

            </div>
            <div className="" style={{ display: 'flex', flexDirection: 'row',gap:15 }}>
                <div className="">
                    <table>
                        <thead>
                            <tr>
                                <th>Cell 1</th>
                                <th>Cell 2</th>
                                <th>Delta G</th>
                            </tr>
                        </thead>
                        <tbody>
                            {roundPairs.map((item, index) => {
                                return <tr key={index}>
                                    <td>{item.node.name}</td>
                                    <td>{item.node2.name}</td>
                                    <td>{item.deltaG}</td>
                                </tr>
                            })}
                        </tbody>
                    </table>
                </div>
                
                <div style={{ width: 250 }}>
                    <h3 style={{margin:0}}>Gain(G) Evolution </h3>
                    {
                        gValues.length > 0 ? (
                            <ResponsiveContainer style={{ pointerEvents: 'none' }} width="100%" height={250} >
                                <LineChart data={gValues}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="round" label={{ value: 'Round', position: 'insideBottom', offset: -5 }
                                    } />
                                    < YAxis label={{ value: 'G value', angle: -90, position: 'insideLeft' }} />
                                    < Tooltip />
                                    <Legend />
                                    < Line
                                        type="monotone"
                                        dataKey="greateG"
                                        stroke="#10b981"
                                        name="greateG"
                                        strokeWidth={2}
                                        dot={{ r: 4 }}
                                    />
                                    < Line
                                        type="monotone"
                                        dataKey="littleG"
                                        stroke="#f59e0b"
                                        name="littleG"
                                        strokeWidth={2}
                                        dot={{ r: 4 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <p style={{ color: '#6b7280' }}> No rounds completed yet.</p>
                        )}
                </div>
            </div>
            {
                (
                    <div style={{ marginTop: 24 }}>
                        <h3>Swap History </h3>
                        < table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }
                        }>
                            <thead>
                                <tr style={{ background: '#f9fafb' }}>
                                    <th style={thStyle}> Round </th>
                                    < th style={thStyle} > Cell 1 </th>
                                    < th style={thStyle} > Cell 2 </th>
                                    < th style={thStyle} > DeltaG </th>
                                    < th style={thStyle} > G </th>
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    swapLog.map((s, i) => (
                                        <tr key={i} >
                                            <td style={tdStyle} > {s.round} </td>
                                            < td style={tdStyle} > {s.cell1?.name || s.cell1?.id} </td>
                                            < td style={tdStyle} > {s.cell2?.name || s.cell2?.id} </td>
                                            < td style={tdStyle} > {s.littleG} </td>
                                            < td style={tdStyle} > {s.greateG?.toFixed?.(2) ?? s.greateG} </td>
                                        </tr>
                                    ))
                                }
                            </tbody>
                        </table>
                    </div>
                )}
        </div>
    );
};

const thStyle = {
    padding: '8px 12px',
    textAlign: 'left',
    borderBottom: '1px solid #e5e7eb',
    fontWeight: 600,
    color: '#374151',
};

const tdStyle = {
    padding: '6px 12px',
    borderBottom: '1px solid #f3f4f6',
};

export default KLVisualizer;

// test_KL(getMockSG2())