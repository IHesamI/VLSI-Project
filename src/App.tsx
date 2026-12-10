import { useState, useMemo, useEffect, useCallback } from 'react';
import GateToolbar from './component/GateToolbar';
import CircuitCanvas from './component/CircuitCanvas';
import StatusBar from './component/StatusBar';
import { computeEvaluatedGates, buildExportData } from './component/CircuitHelper';
import './styles/LogicPlayground.css';
import { indexToLetters } from './utils/GateUtils';
import type { Cell, Gate, Wire } from './utils/types';
import SeedGrowthVisualizer from './component/SeedGrowthVisualizer';
import { realTest } from './mock/realTest';
import { handleOnExport } from './utils/download';
import { useLocalItems } from './hooks/useLocalItems';
import Examples from './component/Examples';

export default function App() {
  const [gates, setGates] = useState<Gate[]>([]);
  const [wires, setWires] = useState<Wire[]>([]);
  const [nextGateId, setNextGateId] = useState(1);
  const [selectedWireIndex, setSelectedWireIndex] = useState(-1);
  const { savedItems, addItem, removeItem } = useLocalItems();

  const [seedData, setSeedData] = useState<{
    nodes: Gate[];
    wires: Wire[];
  } | null>((import.meta.env.VITE_MOCK_TEST) ? realTest : null);

  const evaluatedGates = useMemo(() => computeEvaluatedGates(gates, wires), [gates, wires]);

  const handleAddGate = useCallback(
    (type: any, x: number, y: number) => {
      const id = nextGateId;
      setNextGateId((prev) => prev + 1);
      setGates((prev) => [
        ...prev,
        {
          id,
          name: indexToLetters(id - 1),
          type,
          x,
          y,
        },
      ]);
      setSelectedWireIndex(-1);
    },
    [nextGateId]
  );

  const handleMoveGate = useCallback((gateId: number, x: number, y: number) => {
    setGates((prev) => prev.map((g) => (g.id === gateId ? { ...g, x, y } : g)));
  }, []);

  const handleRenameGate = useCallback((gateId: number, name: string) => {
    setGates((prev) => prev.map((g) => (g.id === gateId ? { ...g, name } : g)));
  }, []);

  const handleConnectWire = useCallback((newWire: any) => {
    setWires((prev) => [
      ...prev.filter(
        (w) => !(w.toGateId === newWire.toGateId && w.toInputIndex === newWire.toInputIndex)
      ),
      newWire,
    ]);
  }, []);

  const handleOnImport = (data: any) => {
    setWires(data.wires);
    setGates(data.gates);
  }


  const handleClearAll = useCallback(() => {
    setGates([]);
    setWires([]);
    setNextGateId(1);
    setSelectedWireIndex(-1);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: any) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedWireIndex !== -1 && selectedWireIndex < wires.length) {
          setWires((prev) => prev.filter((_, idx) => idx !== selectedWireIndex));
          setSelectedWireIndex(-1);
          e.preventDefault();
        }
      } else if (e.key === 'Escape') {
        setSelectedWireIndex(-1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedWireIndex, wires.length]);

  const handleVisualizer = () => {
    const data = buildExportData(evaluatedGates, wires) as {
      nodes: Gate[];
      wires: Wire[];
    };
    setGates([]);
    setWires([]);
    setNextGateId(1)
    setSelectedWireIndex(-1);
    setSeedData(data);
  }
  const handleDeleteGate = useCallback((gateId: number) => {
    setGates((prev) => prev.filter((g) => g.id !== gateId));
    setWires((prev) =>
      prev.filter((w) => w.fromGateId !== gateId && w.toGateId !== gateId)
    );
    setSelectedWireIndex(-1);
  }, []);
  const handleBackToCanvas = () => {
    setSeedData(null);
  }


  return (
    <div className="logic-page">
      <div className="app">
        {
          seedData ?
            <SeedGrowthVisualizer
              handleBackToCanvas={handleBackToCanvas}
              initialCells={seedData.nodes as Cell[]}
              wires={seedData.wires}
            />
            :
            <>
              <div>
                <GateToolbar/>
                <Examples
                  handleRemoveExample={removeItem}
                  handleSetExample={(exampl) => {
                    setWires(exampl.wires);
                    setGates(exampl.gates);
                  }}
                  savedItems={savedItems}
                />

              </div>
              <CircuitCanvas
                gates={evaluatedGates}
                wires={wires}
                selectedWireIndex={selectedWireIndex}
                onSelectWire={setSelectedWireIndex}
                onAddGate={handleAddGate}
                onDeleteGate={handleDeleteGate}
                onMoveGate={handleMoveGate}
                onRenameGate={handleRenameGate}
                onConnectWire={handleConnectWire}
                onClearSelection={() => setSelectedWireIndex(-1)}
              />

              <StatusBar
                onSaveCurrent={() => {
                  if (!gates.length || !wires.length)
                    return alert('Nothing to save — the board is empty.');
                  addItem({
                    gates,
                    wires,
                  });
                }}
                // addItem
                onClear={handleClearAll}
                handleVisualizer={handleVisualizer}
                onExport={() => handleOnExport(wires, gates)}
                onImport={handleOnImport}

              />
            </>}
      </div>
    </div>
  );
}