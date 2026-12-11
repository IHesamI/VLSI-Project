import { groupBy } from "../utils/GateUtils";
import type { Cell, Gate, gate_types, Wire } from "../utils/types";

export const GATE_TYPES = ['NAND', 'NOT', 'NOR', 'AND', 'OR', 'XOR', 'VDD'];
export const GATE_WIDTH = 100;
export const GATE_HEIGHT = 64;
export const INPUT_RADIUS = 7;
export const OUTPUT_RADIUS = 8;
export const PORT_SPACING = 18;

export const GATE_COLORS = {
    NAND:'#89b4fa',
    NOT: '#f9e2af',
    NOR: '#a6e3a1',
    AND: '#cba6f7',
    OR:  '#fab387',
    XOR: '#f38ba8',
    VDD: '#94e2d5',
};

function findGateArea(type: keyof typeof GATE_COLORS) {
    switch (type) {
        case 'NAND':
        case 'NOR':
        case 'AND':
        case 'OR':
        case 'XOR':
            return 3;
        case 'NOT':
        case 'VDD':
            return 1;
    }
}

export function getGateInputsCount(type: gate_types) {
    switch (type) {
        case 'NOT':
            return 1;
        case 'VDD':
            return 0;
        case 'NAND':
        case 'NOR':
        case 'AND':
        case 'OR':
        case 'XOR':
            return 2;
        default:
            return 2;
    }
}

export function getInputPositions(gate: Gate) {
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

export function getOutputPosition(gate: Gate) {
    return {
        x: gate.x + GATE_WIDTH,
        y: gate.y + GATE_HEIGHT / 2,
    };
}

export function evaluateGate(gate:Gate, gates:Gate[], wires:Wire[], visited = new Set()):boolean {
    if (visited.has(gate.id)) return false; // guard against feedback loops
    visited.add(gate.id);

    // VDD is a constant source, always true
    if (gate.type === 'VDD') return true;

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
        case 'NAND':
            return !inputs.every((v) => v === true);
        case 'OR':
            return inputs.some((v) => v === true);
        case 'NOR':
            return !inputs.some((v) => v === true);
        case 'NOT':
            return !inputs[0];
        case 'XOR':
            return inputs[0] !== inputs[1];
        default:
            return false;
    }
}

export function computeEvaluatedGates(gates: Gate[], wires: Wire[]) {
    return gates.map((g) => ({
        ...g,
        outputValue: evaluateGate(g, gates, wires),
    }));
}

export function buildExportData(evaluatedGates: Gate[], wires: Wire[]) {
    const netsByWire = new Map();
    evaluatedGates.forEach((g:Gate) => {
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
        .map(([, value], index) => {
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
            value: (g as any).outputValue,
            wires: wires.filter(item => item.fromGateId == g.id || item.toGateId == g.id),
            position: { x: Math.round(g.x), y: Math.round(g.y) },
            inputs: inputNets,
            outputs: [outNetName],
            nets: Object.entries(nets).filter(item => item[1].has(g.id)).map(item => item[0]),
            area: findGateArea(g.type),
        };
    });
    return {
        nodes: nodes.map((item: any) => {
            return {
                id: item.id,
                type: item.type,
                area: item.area,
                wires: item.wires,
                name: item.name,
                locked: false,
                outNets: item.nets,
                partition: null,
            } as Cell;
        }) as Cell[],
        wires,
    }

}