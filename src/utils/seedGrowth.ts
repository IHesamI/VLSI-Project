import type { Cell } from "./types";

function randomIntFromInterval(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1) + min);
}

function SGGain(currentNode: Cell, otherNodes: Cell[], targetPartition: number) {

    const currentNodeNets = currentNode.outNets;

    const positiveGain = currentNodeNets.filter((net) => {
        return otherNodes.filter(item => item.Partition == targetPartition && item.outNets.includes(net)).length > 0;
    }).length;

    const negativeGain = currentNodeNets.filter((net) => {
        return otherNodes
            .filter(item => item.Partition != targetPartition)
            .find(item => item.outNets.includes(net));
    }).length;
    return positiveGain - negativeGain
}


// TODO's
function seedGrowth(cells: Cell[], paritions_size = 4) {
    //  Iterate to find best new cell
    // #1fff31 -find each node gain 
    // #1fff31 -traverse tree
    // #ff231f -select a random node
    // #ff231f -lock the node
    // #ff231f -repeat to select partition 

    const paritioned_cells: Cell[] = []
    let current_partition_id = 1;
    let current_partition_size = 1;
    let initialNode = 2
    // randomIntFromInterval(0, cells.length - 1);

    cells[initialNode].Partition = current_partition_id;
    cells[initialNode].locked = true;


    while (cells.length != paritions_size) {
        const cellsGain = []
        let min: number = Infinity;
        for (const cell of cells) {
            const cellGain = {
                id: cell.name, gain: SGGain(cell, [...paritioned_cells, ...cells], current_partition_id)
            };
            min = Math.min(min, cellGain.gain);
            cellsGain.push(cellGain);
        }
        const targetIndex = cellsGain.findIndex(item => item.gain == min);
        cells[targetIndex].Partition = current_partition_id;
        cells[targetIndex].locked = true;
        paritioned_cells.push(cells[targetIndex])
        cells.splice(targetIndex, 1);
        current_partition_size++;
        if (current_partition_size == paritions_size) {
            current_partition_size = 0;
            current_partition_id++;
        }
    }
}

const cells: Cell[] = [
    { name: 'A', outNets: [1, 4], locked: false, Partition: null },
    { name: 'B', outNets: [1, 2], locked: false, Partition: null },
    { name: 'C', outNets: [2], locked: false, Partition: null },
    { name: 'D', outNets: [10, 11], locked: false, Partition: null },
    { name: 'E', outNets: [2, 6, 5, 12], locked: false, Partition: null },
    { name: 'F', outNets: [10, 4, 5], locked: false, Partition: null },
    { name: 'G', outNets: [6], locked: false, Partition: null },
    { name: 'H', outNets: [11], locked: false, Partition: null },
    { name: 'I', outNets: [3, 9, 8], locked: false, Partition: null },
    { name: 'J', outNets: [12, 8, 7], locked: false, Partition: null },
    { name: 'K', outNets: [8, 7], locked: false, Partition: null },
    { name: 'L', outNets: [6], locked: false, Partition: null },
]


seedGrowth(cells,4)