import { eventManager } from "./eventManager.ts";
import { wait } from "./GateUtils.ts";
import type { Cell } from "./types";


export function onlyUnique(value: any, index: number, array: any[]) {
    return array.indexOf(value) === index;
}

export function findUniquePartitoins(cells: Cell[]){
    return cells.map(item => item.partition).filter(onlyUnique) as number[]
}

function findNodePartitionById(nodeId: number, nodes: Cell[]) {
    return nodes.find(node => node.id == nodeId)?.partition!;
}

export function findNodeDV(currentNdoe: Cell, nodes: Cell[]) {
    const Ec = currentNdoe.wires.filter(item => {
        return findNodePartitionById(item.toGateId, nodes) != currentNdoe.partition ||
            findNodePartitionById(item.fromGateId, nodes) != currentNdoe.partition
    }).length;

    const Enc = currentNdoe.wires.filter(item => {
        return findNodePartitionById(item.toGateId, nodes) == currentNdoe.partition &&
            findNodePartitionById(item.fromGateId, nodes) == currentNdoe.partition
    }).length;

    return Ec - Enc;
}

export function findDeltaG(node1: Cell, node2: Cell) {
    const connected = node1.wires.find(item =>
        (item.fromGateId == node1.id && item.toGateId == node2.id) ||
        (item.fromGateId == node2.id && item.toGateId == node1.id)
    )
    return node1.dv! + node2.dv! - (connected ? 2 : 0);
}

export async function findBestDeltaG(temp1: Cell[], temp2: Cell[]): Promise<[number, Cell, Cell]> {
    let maxDelta = -Infinity;
    let best_Swap_node1: Cell = null!;
    let best_Swap_node2: Cell = null!;

    for (const node of temp1) {
        for (const node2 of temp2) {
            const itemDelta = findDeltaG(node, node2);
            eventManager.emit('kl_pair_created', { deltaG: itemDelta, node, node2 });
            await wait(500);
            if (itemDelta > maxDelta) {
                maxDelta = itemDelta;
                best_Swap_node1 = node as any;
                best_Swap_node2 = node2 as any;

            }
        }
    }

    const temp = best_Swap_node1.partition
    best_Swap_node1.partition = best_Swap_node2.partition;
    best_Swap_node2.partition = temp;

    best_Swap_node1.fixed = true;
    best_Swap_node2.fixed = true;

    return [maxDelta, best_Swap_node1, best_Swap_node2];
}

export async function klAlgorithm(nodes_partition1: Cell[], nodes_partition2: Cell[]) {

    let temp1 = [...nodes_partition1];
    let temp2 = [...nodes_partition2];
    let total = [...temp1, ...temp2];
    let greateG = 0
    const [littleG, cell1, cell2,] = await findBestDeltaG(temp1, temp2);

    greateG += littleG;

    temp1 = temp1.filter(item => item.id != cell1.id);
    temp1.push(cell2);

    temp2 = temp2.filter(item => item.id != cell2.id);
    temp2.push(cell1);

    temp1 = temp1.map(item => ({ ...item, dv: findNodeDV(item, total) }))
    temp2 = temp2.map(item => ({ ...item, dv: findNodeDV(item, total) }))
    total = [...temp1, ...temp2];

    eventManager.emit('klMaxGSelected', { greateG, littleG, cell1, cell2, total });


    const records = []

    records.push({
        greateG,
        total,
    });
    await wait(500);

    while (greateG != 0) {
        const [littleG, cell1, cell2,] =
            await findBestDeltaG(
                temp1.filter(item => !item.fixed),
                temp2.filter(item => !item.fixed),);

        greateG += littleG;
        temp1 = temp1.filter(item => item.id != cell1.id);
        temp1.push(cell2);
        temp2 = temp2.filter(item => item.id != cell2.id);
        temp2.push(cell1);
        total = [...temp1, ...temp2];
        eventManager.emit('klMaxGSelected', { greateG, littleG, cell1, cell2, total });

        temp1 = temp1.map(item => ({ ...item, dv: findNodeDV(item, total) }));
        temp2 = temp2.map(item => ({ ...item, dv: findNodeDV(item, total) }));

        records.push({
            greateG,
            total,
        });
        await wait(500);
    }
    const maxRecord = records.reduce((prevRecord, currentRecord) => prevRecord.greateG < currentRecord.greateG ? currentRecord : prevRecord, records[0])
    return maxRecord
}