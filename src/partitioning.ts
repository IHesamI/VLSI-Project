import { type GateConfig, type WireConfig } from './types';

export interface PartitionAssignment {
  step: number;
  gateId: string;
  partitionId: string;
  reason: string;
}

export interface SeedGrowthResult {
  assignments: Record<string, string>; // gateId -> partitionId
  history: PartitionAssignment[];
}

interface SeedGrowthOptions {
  seeds: Record<string, string>; // partitionId -> initial gateId
  maxPerPartition?: number;
}

function getNeighbors(gateId: string, wires: WireConfig[]): string[] {
  const neighbors = new Set<string>();
  for (const wire of wires) {
    if (wire.sourceGateId === gateId && wire.targetGateId) {
      neighbors.add(wire.targetGateId);
    }
    if (wire.targetGateId === gateId && wire.sourceGateId) {
      neighbors.add(wire.sourceGateId);
    }
  }
  return Array.from(neighbors);
}

export function runSeedGrowthPartitioning(
  gates: GateConfig[],
  wires: WireConfig[],
  { seeds, maxPerPartition = Infinity }: SeedGrowthOptions
): SeedGrowthResult {
  const gateIds = gates.map((g) => g.id);
  const assignments: Record<string, string> = {};
  const history: PartitionAssignment[] = [];
  let step = 0;

  // 1. Place initial seeds
  for (const [partitionId, gateId] of Object.entries(seeds)) {
    if (gateIds.includes(gateId) && !assignments[gateId]) {
      assignments[gateId] = partitionId;
      step += 1;
      history.push({
        step,
        gateId,
        partitionId,
        reason: 'Initial seed',
      });
    }
  }

  // 2. Grow partitions iteratively
  while (Object.keys(assignments).length < gateIds.length) {
    let bestCandidate: {
      gateId: string;
      partitionId: string;
      affinity: number;
      reason: string;
    } | null = null;

    for (const gateId of gateIds) {
      if (assignments[gateId]) continue;

      const neighbors = getNeighbors(gateId, wires);
      const affinityByPartition: Record<string, number> = {};

      for (const neighborId of neighbors) {
        const pId = assignments[neighborId];
        if (pId) {
          affinityByPartition[pId] = (affinityByPartition[pId] ?? 0) + 1;
        }
      }

      for (const [partitionId, affinity] of Object.entries(affinityByPartition)) {
        const currentCount = Object.values(assignments).filter(
          (id) => id === partitionId
        ).length;

        if (currentCount >= maxPerPartition) continue;

        if (
          !bestCandidate ||
          affinity > bestCandidate.affinity ||
          (affinity === bestCandidate.affinity && gateId < bestCandidate.gateId)
        ) {
          bestCandidate = {
            gateId,
            partitionId,
            affinity,
            reason: `Connected to ${affinity} gate(s) in ${partitionId}`,
          };
        }
      }
    }

    // Fallback if a gate is disconnected from current frontiers
    if (!bestCandidate) {
      const remaining = gateIds.find((id) => !assignments[id]);
      const partitionCounts = Object.keys(seeds).map((pId) => ({
        pId,
        count: Object.values(assignments).filter((id) => id === pId).length,
      }));
      const smallestPartition = partitionCounts
        .filter((item) => item.count < maxPerPartition)
        .sort((a, b) => a.count - b.count)[0];

      if (!remaining || !smallestPartition) break;

      bestCandidate = {
        gateId: remaining,
        partitionId: smallestPartition.pId,
        affinity: 0,
        reason: 'Fallback assignment to balance partition size',
      };
    }

    assignments[bestCandidate.gateId] = bestCandidate.partitionId;
    step += 1;
    history.push({
      step,
      gateId: bestCandidate.gateId,
      partitionId: bestCandidate.partitionId,
      reason: bestCandidate.reason,
    });
  }

  return { assignments, history };
}