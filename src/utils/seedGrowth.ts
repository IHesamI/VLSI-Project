import { wait } from "./GateUtils.ts";
import type { Cell } from "./types.ts";

function findLast<T>(items: T[], predictor: (item: T) => boolean) {
    return items.filter(predictor).pop()
}

function findLastIndex<T>(items: T[], predictor: (item: T) => boolean): number {
    let index = -1
    items.forEach((item, itemIndex) => {
        if (predictor(item)) {
            index = itemIndex;
        }
    })
    return index;
}

function randomIntFromInterval(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1) + min);
}

function SGGain(currentNode: Cell, otherNodes: Cell[], targetPartition: number) {
    otherNodes = otherNodes.filter(item => item.name != currentNode.name);
    const currentNodeNets = currentNode.outNets;
    const positiveGain = currentNodeNets.filter((net) => {
        return otherNodes.filter(item => item.partition == targetPartition && item.outNets.includes(net)).length > 0;
    }).length;

    const negativeGain = currentNodeNets.filter((net) => {
        return otherNodes
            .filter(item => item.partition != targetPartition)
            .find(item => item.outNets.includes(net));
    }).length;
    return positiveGain - negativeGain
}


const createResolver = () => {
    let resolve, reject;
    const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });
    return { resolve, reject, promise };
}

// TODO's
// #ff231f : TODO
// #1fff31 : Complete

export async function seedGrowth(
    cells: Cell[],
    paritions_size = 4,
    onSendEvent: (event: "gain_update" | 'cell_updated' | 'stop_process', payload: any) => void, ignoreWait = false) {
    const paritioned_cells: Cell[] = []
    let current_partition_id = 1;
    let current_partition_size = 1;
    let targetIndex = randomIntFromInterval(0, cells.length - 1);

    cells[targetIndex].partition = current_partition_id;
    cells[targetIndex].locked = true;
    paritioned_cells.push(cells[targetIndex]);
    onSendEvent('cell_updated', cells[targetIndex]);
    (!ignoreWait && await wait(1500))
    cells.splice(targetIndex, 1);
    while (cells.length != paritions_size) {
        const cellsGain = []
        let max: number = -Infinity;
        for (const cell of cells) {
            const cellGain = {
                id: cell.name,
                gain: SGGain(cell, [...paritioned_cells, ...cells], current_partition_id),
                cell,
            };
            max = Math.max(max, cellGain.gain);
            cellsGain.push(cellGain);
            onSendEvent('gain_update', cellGain);
            (!ignoreWait && await wait(500));
        }
        targetIndex = findLastIndex(cellsGain, (item => item.gain == max));
        cells[targetIndex].partition = current_partition_id;
        cells[targetIndex].locked = true;
        let { promise,resolve } = createResolver();
        // const resolve = () => {
        //     console.error('resolve is called')
        // }
        onSendEvent('stop_process', resolve)
        await promise;
        onSendEvent('cell_updated', cells[targetIndex]);
        paritioned_cells.push(cells[targetIndex]);
        cells.splice(targetIndex, 1);
        current_partition_size++;
        (!ignoreWait && await wait(1500))
        if (current_partition_size == paritions_size) {
            current_partition_size = 0;
            current_partition_id++;
        }

    }
    current_partition_id++;
    for await (const cell of cells) {
        cell.locked = true;
        cell.partition = current_partition_id;
        paritioned_cells.push(cell);
        onSendEvent('cell_updated', cell);
        (!ignoreWait && await wait(400))
    }
    return paritioned_cells;
}