import { type GateConfig, type PartitionConfig, type Point } from './types';

export interface PartitionSlotConfig {
  partitionId: string;
  slots: Point[];
}

export const PARTITION_SLOTS: Record<string, Point[]> = {
  'partition-1': [
    { x: 110, y: 140 },
    { x: 110, y: 310 },
    { x: 340, y: 200 },
    { x: 340, y: 390 },
  ],
  'partition-2': [
    { x: 610, y: 160 },
    { x: 610, y: 350 },
    { x: 860, y: 240 },
    { x: 880, y: 440 },
  ],
};

export function computeDynamicGatePositions(
  gates: GateConfig[],
  assignments: Record<string, string>,
  partitions: PartitionConfig[]
): Record<string, Point> {
  const positions: Record<string, Point> = {};
  const countsByPartition: Record<string, number> = {};

  for (const gate of gates) {
    const partitionId = assignments[gate.id];
    if (!partitionId) {
      positions[gate.id] = gate.position;
      continue;
    }

    const slotIndex = countsByPartition[partitionId] ?? 0;
    countsByPartition[partitionId] = slotIndex + 1;

    const configuredSlots = PARTITION_SLOTS[partitionId];
    if (configuredSlots && configuredSlots[slotIndex]) {
      positions[gate.id] = configuredSlots[slotIndex];
      continue;
    }

    // Fallback grid inside partition bounds if more gates than preset slots
    const partition = partitions.find((p) => p.id === partitionId);
    if (partition) {
      const cols = 2;
      const col = slotIndex % cols;
      const row = Math.floor(slotIndex / cols);
      positions[gate.id] = {
        x: partition.x + 70 + col * 210,
        y: partition.y + 90 + row * 150,
      };
    } else {
      positions[gate.id] = gate.position;
    }
  }

  return positions;
}