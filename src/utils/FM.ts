import { wait } from "./GateUtils.ts";
import { findUniquePartitoins } from "./KL.ts";
import type { Cell } from "./types";


function findArea(partition: number, totalCells: Cell[]) {
    return totalCells.filter(item => item.partition == partition).reduce((sum, prev) => sum + prev.area, 0);
}

// dg(c) = FS(c) – TE(c)
// FSc cut nets that only connected to c in the c's partition 
// TEc uncut nets in the c partition

function gainCell(cell: Cell, totalCells: Cell[]) {
    const otherCells = totalCells.filter(item => item.id != cell.id);
    const TEc = cell.outNets.filter(netID => {
        return otherCells.filter(item => item.outNets.includes(netID)).every(item => item.partition == cell.partition)
    }).length
    const FSc = cell.outNets.filter(netID => {
        return otherCells.filter(item => item.outNets.includes(netID))
            .every(item => item.partition != cell.partition)
    }).length
    return FSc - TEc
}



export async function FM_algorithm(cells: Cell[], r: number = 0.375,
    onRoundGainsUpdate: (cellItem: Cell, gain: number) => void,
    onCellUpdate: (cell: Cell) => void,
    onGainUpdate: (gain: number) => void): Promise<Cell[]> {

    const maxArea = cells.reduce((max, cur) => max > cur.area ? max : cur.area, cells[0].area);
    const totalArea = cells.reduce((sum, prev) => sum + prev.area, 0);
    const partitions = findUniquePartitoins(cells);

    const targetPartition = partitions[0];
    const checkAreaCriterion = (area: number) => {
        return (r * totalArea - maxArea) <= area && area <= (r * totalArea + maxArea)
    }

    let areas = {
        [partitions[0]]: findArea(partitions[0], cells),
        [partitions[1]]: findArea(partitions[1], cells)
    };
    const records = []
    let gain = 0;
    records.push({ gain, currentCells: cells.map(item => ({ ...item })) })

    for (const cell of cells) {
        let mostGains: {
            cellItem: Cell,
            gain: number
        }[] = [];
        const gains = []
        for (const cellItem of cells.filter(item => !item.locked)) {
            const gain = gainCell(cellItem, cells);
            gains.push({ cellItem, gain })
            onRoundGainsUpdate(cellItem, gain);
            await wait(500);
        }

        // filter only safe area options
        mostGains = gains.filter(item => {
            const targetArea = item.cellItem.partition == targetPartition
                ? areas[targetPartition] - item.cellItem.area :
                areas[targetPartition] + item.cellItem.area
            return checkAreaCriterion(targetArea);
        });

        const maxGain = Math.max(...mostGains.map(obj => obj.gain));
        gain += maxGain;
        mostGains = mostGains.filter(item => item.gain == maxGain);

        const targetCell = mostGains[0];
        if (targetCell) {
            targetCell.cellItem.locked = true;
            targetCell.cellItem.partition =
                targetCell.cellItem.partition == partitions[0] ?
                    partitions[1] :
                    partitions[0];
            await wait(500);
            onCellUpdate(targetCell.cellItem);
            areas = {
                [partitions[0]]: findArea(partitions[0], cells),
                [partitions[1]]: findArea(partitions[1], cells)
            };
        }
        await wait(1500);
        onGainUpdate(gain);
        records.push({ gain, currentCells: cells.map(item => ({ ...item, })) })
    }
    ;
    return records.reduce((prev, current) => prev.gain >= current.gain ? prev : current, records[0]).currentCells;
}