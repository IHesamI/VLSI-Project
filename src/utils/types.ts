export type Cell = {
    name: string,
    outNets: number[];
    locked: boolean;
    Partition: null | number;
}

const cell: Cell = {
    locked: false,
    name: "A",
    outNets: [2, 5],
    Partition: null,
}

const cell2: Cell = {
    locked: false,
    name: "B",
    outNets: [2, 1],
    Partition: null,
}

const cell3: Cell = {
    locked: false,
    name: "C",
    outNets: [3, 2],
    Partition: null,
}

const cell4: Cell = {
    locked: false,
    name: "D",
    outNets: [1, 3],
    Partition: null,
}

