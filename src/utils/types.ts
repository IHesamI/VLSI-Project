export type gate_types = 'NAND' | 'NOT' | 'NOR' | 'AND' | 'OR' | 'XOR' | 'VDD';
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
    type: gate_types,
    x?: number;
    y?: number;
}

export type Wire = {
    fromGateId: number;
    fromOutputIndex: number;
    toGateId: number;
    toInputIndex: number;
};

export type Gate = {
    "id": number;
    "name": string;
    "type": gate_types,
    "x": number;
    "y": number;
}

export type localItems = {
    wires: Wire[];
    gates: Gate[];
};