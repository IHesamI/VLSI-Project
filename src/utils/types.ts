export type Cell = {
    id: string | number;
    name: string,
    outNets: number[];
    locked: boolean;
    partition: null | number;
    wires: Wire[],
    dv?: number;
    fixed?: boolean,
    area: number,
    type: 'NAND' | 'OR' | 'NOR',
}

export type Wire = {
    fromGateId: number;
    fromOutputIndex: number;
    toGateId: number;
    toInputIndex: number;
};