import { useRef, useEffect, useState, useCallback } from 'react';
import {
  GATE_TYPES,
  GATE_WIDTH,
  GATE_HEIGHT,
  INPUT_RADIUS,
  OUTPUT_RADIUS,
  GATE_COLORS,
  getInputPositions,
  getOutputPosition,
} from './CircuitHelper';
import type { Gate, Wire } from '../utils/types';

const CANVAS_WIDTH = window.screen.width;
const CANVAS_HEIGHT = 560;

export default function CircuitCanvas({
  gates,
  wires,
  selectedWireIndex,
  onSelectWire,
  onAddGate,
  onMoveGate,
  onRenameGate,
  onConnectWire,
  onClearSelection,
  onDeleteGate,
}: {
  gates: Gate[],
  wires: Wire[],
  selectedWireIndex: any,
  onSelectWire: any,
  onAddGate: any,
  onMoveGate: any,
  onRenameGate: any,
  onConnectWire: any,
  onClearSelection: any,
  onDeleteGate: any,
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [selectedOutput, setSelectedOutput] = useState(null);
  const [hoveredGateId, setHoveredGateId] = useState(null);
  const [hoveredInputIndex, setHoveredInputIndex] = useState(null);
  const [draggingGateId, setDraggingGateId] = useState(null);
  const [cursor, setCursor] = useState('crosshair');

  const dragOffsetRef = useRef({ x: 0, y: 0 });

  const getCanvasCoords = (e: any) => {
    const canvas = canvasRef.current! as HTMLCanvasElement;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const findGateAt = useCallback(
    (x: number, y: number) => {
      for (let i = gates.length - 1; i >= 0; i--) {
        const g = gates[i];
        if (x >= g.x && x <= g.x + GATE_WIDTH && y >= g.y && y <= g.y + GATE_HEIGHT) {
          return g;
        }
      }
      return null;
    },
    [gates]
  );

  const findInputPortAt = useCallback(
    (x: number, y: number) => {
      for (let i = gates.length - 1; i >= 0; i--) {
        const gate = gates[i];
        const inputs = getInputPositions(gate);
        for (let idx = 0; idx < inputs.length; idx++) {
          const pos = inputs[idx];
          const dx = x - pos.x;
          const dy = y - pos.y;
          if (dx * dx + dy * dy <= (INPUT_RADIUS + 6) ** 2) {
            return { gateId: gate.id, inputIndex: idx };
          }
        }
      }
      return null;
    },
    [gates]
  );

  const findOutputPortAt = useCallback(
    (x: number, y: number) => {
      for (let i = gates.length - 1; i >= 0; i--) {
        const gate = gates[i];
        const pos = getOutputPosition(gate);
        const dx = x - pos.x;
        const dy = y - pos.y;
        if (dx * dx + dy * dy <= (OUTPUT_RADIUS + 6) ** 2) {
          return { gateId: gate.id, outputIndex: 0 };
        }
      }
      return null;
    },
    [gates]
  );

  const findWireAt = useCallback(
    (x: number, y: number) => {
      for (let i = wires.length - 1; i >= 0; i--) {
        const w = wires[i];
        const fromGate = gates.find((g) => g.id === w.fromGateId);
        const toGate = gates.find((g) => g.id === w.toGateId);
        if (!fromGate || !toGate) continue;

        const fromPos = getOutputPosition(fromGate);
        const toPos = getInputPositions(toGate)[w.toInputIndex];
        if (!toPos) continue;

        const steps = 20;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const cp1x = fromPos.x + 50;
          const cp1y = fromPos.y;
          const cp2x = toPos.x - 50;
          const cp2y = toPos.y;
          const mt = 1 - t;
          const bx =
            mt ** 3 * fromPos.x +
            3 * mt ** 2 * t * cp1x +
            3 * mt * t ** 2 * cp2x +
            t ** 3 * toPos.x;
          const by =
            mt ** 3 * fromPos.y +
            3 * mt ** 2 * t * cp1y +
            3 * mt * t ** 2 * cp2y +
            t ** 3 * toPos.y;
          const dx = x - bx;
          const dy = y - by;
          if (dx * dx + dy * dy < 64) {
            return i;
          }
        }
      }
      return -1;
    },
    [gates, wires]
  );

  useEffect(() => {
    setSelectedOutput(null);
  }, [gates.length, wires.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas!.getContext('2d')!;
    ctx.clearRect(0, 0, canvas!.width, canvas!.height);

    // Draw wires
    wires.forEach((wire, idx) => {
      const fromGate = gates.find((g) => g.id === wire.fromGateId);
      const toGate = gates.find((g) => g.id === wire.toGateId);
      if (!fromGate || !toGate) return;

      const fromPos = getOutputPosition(fromGate);
      const toPos = getInputPositions(toGate)[wire.toInputIndex];
      if (!toPos) return;

      let color = '#6c7086';
      let lineWidth = 3;
      if (selectedWireIndex === idx) {
        color = '#f38ba8';
        lineWidth = 5;
      } else if (fromGate.outputValue) {
        color = '#a6e3a1';
      }

      ctx.beginPath();
      ctx.moveTo(fromPos.x, fromPos.y);
      const cp1x = fromPos.x + 50;
      const cp1y = fromPos.y;
      const cp2x = toPos.x - 50;
      const cp2y = toPos.y;
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, toPos.x, toPos.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;

      const angle = Math.atan2(toPos.y - cp2y, toPos.x - cp2x);
      const arrowSize = 8;
      ctx.beginPath();
      ctx.moveTo(toPos.x, toPos.y);
      ctx.lineTo(
        toPos.x - arrowSize * Math.cos(angle - 0.5),
        toPos.y - arrowSize * Math.sin(angle - 0.5)
      );
      ctx.lineTo(
        toPos.x - arrowSize * Math.cos(angle + 0.5),
        toPos.y - arrowSize * Math.sin(angle + 0.5)
      );
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Draw gates
    gates.forEach((gate) => {
      const isHovered = hoveredGateId === gate.id;
      const borderColor = isHovered ? '#f9e2af' : '#585b70';
      const fillColor = GATE_COLORS[gate.type] || '#f5c2e7';

      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;

      const r = 16;
      ctx.beginPath();
      ctx.moveTo(gate.x + r, gate.y);
      ctx.lineTo(gate.x + GATE_WIDTH - r, gate.y);
      ctx.quadraticCurveTo(gate.x + GATE_WIDTH, gate.y, gate.x + GATE_WIDTH, gate.y + r);
      ctx.lineTo(gate.x + GATE_WIDTH, gate.y + GATE_HEIGHT - r);
      ctx.quadraticCurveTo(
        gate.x + GATE_WIDTH,
        gate.y + GATE_HEIGHT,
        gate.x + GATE_WIDTH - r,
        gate.y + GATE_HEIGHT
      );
      ctx.lineTo(gate.x + r, gate.y + GATE_HEIGHT);
      ctx.quadraticCurveTo(gate.x, gate.y + GATE_HEIGHT, gate.x, gate.y + GATE_HEIGHT - r);
      ctx.lineTo(gate.x, gate.y + r);
      ctx.quadraticCurveTo(gate.x, gate.y, gate.x + r, gate.y);
      ctx.closePath();

      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = isHovered ? 4 : 2.5;
      ctx.stroke();

      ctx.font = 'bold 20px "Segoe UI", monospace';
      ctx.fillStyle = '#1e1e2f';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const label = gate.type === 'VDD' ? '1' : gate.type;
      ctx.fillText(label, gate.x + GATE_WIDTH / 2, gate.y + GATE_HEIGHT / 2 - 8);

      ctx.font = '11px "Segoe UI", monospace';
      ctx.fillText(
        gate.name || 'g' + gate.id,
        gate.x + GATE_WIDTH / 2,
        gate.y + GATE_HEIGHT / 2 + 12
      );

      const outPos = getOutputPosition(gate);
      ctx.beginPath();
      ctx.arc(outPos.x, outPos.y, 6, 0, 2 * Math.PI);
      ctx.fillStyle = gate.outputValue ? '#a6e3a1' : '#45475a';
      ctx.shadowBlur = 12;
      ctx.shadowColor = gate.outputValue ? '#a6e3a1' : 'transparent';
      ctx.fill();
      ctx.shadowBlur = 0;

      const inputs = getInputPositions(gate);
      inputs.forEach((pos, idx) => {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, INPUT_RADIUS, 0, 2 * Math.PI);
        ctx.fillStyle = '#313244';
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#000000';
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#cdd6f4';
        ctx.lineWidth = 2;
        ctx.stroke();

        if (hoveredGateId === gate.id && hoveredInputIndex === idx && selectedOutput) {
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, INPUT_RADIUS + 3, 0, 2 * Math.PI);
          ctx.fillStyle = 'rgba(249, 226, 175, 0.35)';
          ctx.fill();
        }
      });

      ctx.beginPath();
      ctx.arc(outPos.x, outPos.y, OUTPUT_RADIUS, 0, 2 * Math.PI);
      ctx.fillStyle = '#f9e2af';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#f9e2af';
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#1e1e2f';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (selectedOutput && selectedOutput.gateId === gate.id) {
        ctx.beginPath();
        ctx.arc(outPos.x, outPos.y, OUTPUT_RADIUS + 3, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(249, 226, 175, 0.3)';
        ctx.fill();
      }
    });

    if (selectedOutput) {
      const srcGate = gates.find((g) => g.id === selectedOutput.gateId);
      if (srcGate) {
        const fromPos = getOutputPosition(srcGate);
        ctx.beginPath();
        ctx.arc(fromPos.x, fromPos.y, 12, 0, 2 * Math.PI);
        ctx.strokeStyle = '#f9e2af';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }, [gates, wires, selectedWireIndex, selectedOutput, hoveredGateId, hoveredInputIndex]);

  const handleMouseMove = (e) => {
    const { x: mouseX, y: mouseY } = getCanvasCoords(e);

    if (draggingGateId !== null) {
      const clampedX = Math.max(10, Math.min(CANVAS_WIDTH - GATE_WIDTH - 10, mouseX - dragOffsetRef.current.x));
      const clampedY = Math.max(10, Math.min(CANVAS_HEIGHT - GATE_HEIGHT - 10, mouseY - dragOffsetRef.current.y));
      onMoveGate(draggingGateId, clampedX, clampedY);
      return;
    }

    const inputPort = findInputPortAt(mouseX, mouseY);
    const outputPort = findOutputPortAt(mouseX, mouseY);
    const gateUnder = findGateAt(mouseX, mouseY);

    setHoveredGateId(inputPort?.gateId ?? gateUnder?.id ?? null);
    setHoveredInputIndex(inputPort ? inputPort.inputIndex : null);

    if (outputPort || (inputPort && selectedOutput)) {
      setCursor('pointer');
    } else if (gateUnder) {
      setCursor('grab');
    } else {
      setCursor('crosshair');
    }
  };

  const handleMouseDown = (e) => {
    const { x: mouseX, y: mouseY } = getCanvasCoords(e);

    const outputPort = findOutputPortAt(mouseX, mouseY);
    if (outputPort) {
      setSelectedOutput({ gateId: outputPort.gateId, outputIndex: outputPort.outputIndex });
      e.preventDefault();
      return;
    }

    const inputPort = findInputPortAt(mouseX, mouseY);
    if (inputPort && selectedOutput) {
      if (selectedOutput.gateId !== inputPort.gateId) {
        onConnectWire({
          fromGateId: selectedOutput.gateId,
          fromOutputIndex: selectedOutput.outputIndex,
          toGateId: inputPort.gateId,
          toInputIndex: inputPort.inputIndex,
        });
      }
      setSelectedOutput(null);
      e.preventDefault();
      return;
    }

    const wireIdx = findWireAt(mouseX, mouseY);
    if (wireIdx !== -1) {
      onSelectWire(wireIdx);
      setSelectedOutput(null);
      e.preventDefault();
      return;
    }

    const gate = findGateAt(mouseX, mouseY);
    if (gate) {
      dragOffsetRef.current = { x: mouseX - gate.x, y: mouseY - gate.y };
      setDraggingGateId(gate.id);
      setSelectedOutput(null);
      onSelectWire(-1);
      setCursor('grabbing');
      e.preventDefault();
      return;
    }

    setSelectedOutput(null);
    onClearSelection();
  };

  const handleMouseUp = () => {
    if (draggingGateId !== null) {
      setDraggingGateId(null);
      setCursor('grab');
    }
  };

  const handleMouseLeave = () => {
    setDraggingGateId(null);
    setHoveredGateId(null);
    setHoveredInputIndex(null);
  };

  const handleContextMenu = (e: any) => {
    e.preventDefault();
    const { x: mouseX, y: mouseY } = getCanvasCoords(e);
    const gate = findGateAt(mouseX, mouseY);
    if (!gate) return;

    const connectedWires = wires.filter(
      (w) => w.fromGateId === gate.id || w.toGateId === gate.id
    );
    const msg =
      connectedWires.length > 0
        ? `Delete gate "${gate.name || 'g' + gate.id}" and its ${connectedWires.length} connected wire(s)?`
        : `Delete gate "${gate.name || 'g' + gate.id}"?`;

    if (window.confirm(msg)) {
      // Clear any in-progress connection originating from this gate
      if (selectedOutput?.gateId === gate.id) setSelectedOutput(null);
      onDeleteGate(gate.id);
    }
  };

  const handleDoubleClick = (e) => {
    const { x: mouseX, y: mouseY } = getCanvasCoords(e);
    const gate = findGateAt(mouseX, mouseY);
    if (!gate) return;

    const currentName = gate.name || 'g' + gate.id;
    const nextName = window.prompt('Rename gate:', currentName);
    if (nextName !== null) {
      onRenameGate(gate.id, nextName.trim() || 'g' + gate.id);
    }
    e.preventDefault();
  };

  const handleDrop = (e: any) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('text/plain');
    if (!GATE_TYPES.includes(type)) return;

    const { x: mouseX, y: mouseY } = getCanvasCoords(e);
    const clampedX = Math.max(10, Math.min(CANVAS_WIDTH - GATE_WIDTH - 10, mouseX - GATE_WIDTH / 2));
    const clampedY = Math.max(10, Math.min(CANVAS_HEIGHT - GATE_HEIGHT - 10, mouseY - GATE_HEIGHT / 2));

    onAddGate(type, clampedX, clampedY);
    setSelectedOutput(null);
  };

  return (
    <div className="canvas-wrapper">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        style={{ cursor, flex: '1' }}
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleContextMenu}   // <-- add this
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        }}
        onDrop={handleDrop}
      />
    </div>
  );
}