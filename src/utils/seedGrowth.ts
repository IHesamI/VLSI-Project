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


// TODO's
// #ff231f : TODO
// #1fff31 : Complete

// #1fff31 -Iterate to find best new cell
// #1fff31 -find each node gain 
// #1fff31 -traverse tree
// #1fff31 -select a random node
// #1fff31 -lock the node
// #1fff31 -repeat to select partition 
export async function seedGrowth(cells: Cell[], paritions_size = 4, onUpdate: (partitionedCell: Cell) => void,ignoreWait=false) {
    const paritioned_cells: Cell[] = []
    let current_partition_id = 1;
    let current_partition_size = 1;
    let targetIndex = randomIntFromInterval(0, cells.length - 1);
    // randomIntFromInterval(0, cells.length - 1);

    cells[targetIndex].partition = current_partition_id;
    cells[targetIndex].locked = true;
    paritioned_cells.push(cells[targetIndex]);
    onUpdate(cells[targetIndex]);
    (!ignoreWait && await wait(1500))
    cells.splice(targetIndex, 1);
    while (cells.length != paritions_size) {
        const cellsGain = []
        let max: number = -Infinity;
        for (const cell of cells) {
            const cellGain = {
                id: cell.name, gain: SGGain(cell, [...paritioned_cells, ...cells], current_partition_id)
            };
            max = Math.max(max, cellGain.gain);
            cellsGain.push(cellGain);
        }
        targetIndex = findLastIndex(cellsGain, (item => item.gain == max));
        cells[targetIndex].partition = current_partition_id;
        cells[targetIndex].locked = true;
        onUpdate(cells[targetIndex]);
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
        onUpdate(cell);
        (!ignoreWait && await wait(500))
    }
    return paritioned_cells;
}