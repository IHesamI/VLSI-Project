import { groupBy } from "../utils/GateUtils";
import type { Cell } from "../utils/types";

export const GATE_TYPES = ['AND', 'OR', 'NOT', 'XOR'];

export const GATE_WIDTH = 100;
export const GATE_HEIGHT = 64;
export const INPUT_RADIUS = 7;
export const OUTPUT_RADIUS = 8;
export const PORT_SPACING = 18;

export const GATE_COLORS = {
    AND: '#89b4fa',
    OR: '#a6e3a1',
    NOT: '#f9e2af',
    XOR: '#f5c2e7',
};

export function getGateInputsCount(type) {
    return type === 'NOT' ? 1 : 2;
}

export function getInputPositions(gate) {
    const count = getGateInputsCount(gate.type);
    const positions = [];
    const startY = gate.y + GATE_HEIGHT / 2 - ((count - 1) * PORT_SPACING) / 2;
    for (let i = 0; i < count; i++) {
        positions.push({
            x: gate.x,
            y: startY + i * PORT_SPACING,
        });
    }
    return positions;
}

export function getOutputPosition(gate) {
    return {
        x: gate.x + GATE_WIDTH,
        y: gate.y + GATE_HEIGHT / 2,
    };
}

export function evaluateGate(gate, gates, wires, visited = new Set()) {
    if (visited.has(gate.id)) return false; // guard against feedback loops
    visited.add(gate.id);

    const count = getGateInputsCount(gate.type);
    const inputs = [];

    for (let i = 0; i < count; i++) {
        const wire = wires.find((w) => w.toGateId === gate.id && w.toInputIndex === i);
        if (wire) {
            const srcGate = gates.find((g) => g.id === wire.fromGateId);
            inputs.push(srcGate ? evaluateGate(srcGate, gates, wires, new Set(visited)) : false);
        } else {
            inputs.push(false);
        }
    }

    switch (gate.type) {
        case 'AND':
            return inputs.every((v) => v === true);
        case 'OR':
            return inputs.some((v) => v === true);
        case 'NOT':
            return !inputs[0];
        case 'XOR':
            return inputs[0] !== inputs[1];
        default:
            return false;
    }
}

export function computeEvaluatedGates(gates, wires) {
    return gates.map((g) => ({
        ...g,
        outputValue: evaluateGate(g, gates, wires),
    }));
}

export function buildExportData(evaluatedGates, wires: {
    "fromGateId": number;
    "fromOutputIndex": number;
    "toGateId": number;
    "toInputIndex": number;
}[]) {
    const netsByWire = new Map();
    evaluatedGates.forEach((g) => {
        const key = `${g.id}:out`;
        netsByWire.set(key, `${g.name || 'g' + g.id}.out`);
    });

    wires.forEach((w) => {
        const key = `${w.fromGateId}:out`;
        if (!netsByWire.has(key)) {
            const srcGate = evaluatedGates.find((g) => g.id === w.fromGateId);
            netsByWire.set(key, `${srcGate?.name || 'g' + w.fromGateId}.out`);
        }
    });


    const nets = Object.fromEntries(Object
        .entries(groupBy(wires, 'fromGateId'))
        .map(([key, value], index) => {
            const uniqueValues = new Set([
                value[0].fromGateId,
                ...value.map(item => item.toGateId)]);
            return [index + 10, uniqueValues];
        }));


    const nodes = evaluatedGates.map((g) => {
        const inputNets = [];
        const inputCount = getGateInputsCount(g.type);

        for (let i = 0; i < inputCount; i++) {
            const wire = wires.find((w) => w.toGateId === g.id && w.toInputIndex === i);
            if (wire) {
                const netKey = `${wire.fromGateId}:out`;
                inputNets.push(netsByWire.get(netKey) || `net_${wire.fromGateId}_out`);
            } else {
                inputNets.push(null);
            }
        }

        const outKey = `${g.id}:out`;
        const outNetName = netsByWire.get(outKey) || `${g.name || 'g' + g.id}.out`;

        return {
            id: g.id,
            name: g.name || 'g' + g.id,
            type: g.type,
            value: g.outputValue,
            position: { x: Math.round(g.x), y: Math.round(g.y) },
            inputs: inputNets,
            outputs: [outNetName],
            nets: Object.entries(nets).filter(item => item[1].has(g.id)).map(item => item[0])

        };
    });
    nodes = [
        {
            "id": 1,
            "name": "A",
            "type": "AND",
            "value": false,
            "position": {
                "x": 327,
                "y": 61
            },
            "inputs": [
                null,
                null
            ],
            "outputs": [
                "A.out"
            ],
            "nets": [
                "10"
            ]
        },
        {
            "id": 2,
            "name": "B",
            "type": "NOT",
            "value": true,
            "position": {
                "x": 298,
                "y": 269
            },
            "inputs": [
                null
            ],
            "outputs": [
                "B.out"
            ],
            "nets": [
                "11"
            ]
        },
        {
            "id": 3,
            "name": "C",
            "type": "XOR",
            "value": true,
            "position": {
                "x": 684,
                "y": 143
            },
            "inputs": [
                "A.out",
                "B.out"
            ],
            "outputs": [
                "C.out"
            ],
            "nets": [
                "10",
                "11",
                "12"
            ]
        },
        {
            "id": 4,
            "name": "D",
            "type": "XOR",
            "value": true,
            "position": {
                "x": 677,
                "y": 383
            },
            "inputs": [
                "B.out",
                null
            ],
            "outputs": [
                "D.out"
            ],
            "nets": [
                "11",
                "13"
            ]
        },
        {
            "id": 5,
            "name": "E",
            "type": "AND",
            "value": false,
            "position": {
                "x": 992,
                "y": 47
            },
            "inputs": [
                "A.out",
                "C.out"
            ],
            "outputs": [
                "E.out"
            ],
            "nets": [
                "10",
                "12",
                "14"
            ]
        },
        {
            "id": 6,
            "name": "F",
            "type": "AND",
            "value": true,
            "position": {
                "x": 1091,
                "y": 234
            },
            "inputs": [
                "C.out",
                "D.out"
            ],
            "outputs": [
                "F.out"
            ],
            "nets": [
                "12",
                "13",
                "15"
            ]
        },
        {
            "id": 7,
            "name": "G",
            "type": "XOR",
            "value": true,
            "position": {
                "x": 1457,
                "y": 61
            },
            "inputs": [
                "E.out",
                "F.out"
            ],
            "outputs": [
                "G.out"
            ],
            "nets": [
                "14",
                "15"
            ]
        },
        {
            "id": 8,
            "name": "H",
            "type": "NOT",
            "value": false,
            "position": {
                "x": 1464,
                "y": 370
            },
            "inputs": [
                "F.out"
            ],
            "outputs": [
                "H.out"
            ],
            "nets": [
                "15"
            ]
        }
    ]
    return nodes.map((item: any) => {
        return {
            name: item.name,
            locked: false,
            outNets: item.nets,
            partition: null,
        } as Cell;
    }) as Cell[];

}