// src/App.jsx
import { useState, useMemo, useEffect, useCallback } from 'react';
import GateToolbar from './component/GateToolbar';
import CircuitCanvas from './component/CircuitCanvas';
import StatusBar from './component/StatusBar';
import { computeEvaluatedGates, buildExportData } from './component/CircuitHelper';
import './styles/LogicPlayground.css';
import { indexToLetters } from './utils/GateUtils';
import type { Cell, Wire } from './utils/types';
import SeedGrowthVisualizer from './component/Visualizer';
import { evaluationData } from './mock/sgdata';
import FMPartitionViewer from './component/FMPartition';

export default function App() {
  const [gates, setGates] = useState([]);
  const [wires, setWires] = useState<Wire[]>([]);
  const [nextGateId, setNextGateId] = useState(1);
  const [selectedWireIndex, setSelectedWireIndex] = useState(-1);
  const [seedData, setSeedData] = useState<{
    nodes: Cell[];
    wires: Wire[];
  } | null>(null);

  const evaluatedGates = useMemo(() => computeEvaluatedGates(gates, wires), [gates, wires]);

  const handleAddGate = useCallback(
    (type, x, y) => {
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

  const handleMoveGate = useCallback((gateId, x, y) => {
    setGates((prev) => prev.map((g) => (g.id === gateId ? { ...g, x, y } : g)));
  }, []);

  const handleRenameGate = useCallback((gateId, name) => {
    setGates((prev) => prev.map((g) => (g.id === gateId ? { ...g, name } : g)));
  }, []);

  const handleConnectWire = useCallback((newWire) => {
    setWires((prev) => [
      ...prev.filter(
        (w) => !(w.toGateId === newWire.toGateId && w.toInputIndex === newWire.toInputIndex)
      ),
      newWire,
    ]);
  }, []);

  const handleClearAll = useCallback(() => {
    setGates([]);
    setWires([]);
    setNextGateId(1);
    setSelectedWireIndex(-1);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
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
    const data = buildExportData(evaluatedGates, wires);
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

  // const exportData = useMemo(
  //   () => (isExportOpen ? buildExportData(evaluatedGates, wires) : null),
  //   [isExportOpen, evaluatedGates, wires]
  // );

  return (
    <div className="logic-page">
      <div className='app'>
        <FMPartitionViewer
          initialCells={[
            {
              id: 1,
              name: 1,
              outNets: [1, 2, 3, 4],
              partition: 1,
              area: 2,
              wires: [],
            },
            {
              wires: [],
              id: 2,
              name: 2,
              outNets: [1, 2],
              partition: 1,
              area: 4,
            },
            {
              wires: [],
              id: 3,
              name: 3,
              outNets: [2, 5],
              partition: 2,
              area: 1,
            },
            {
              wires: [],
              id: 4,
              name: 4,
              outNets: [3, 5],
              partition: 2,
              area: 4,
            },
            {
              wires: [],
              id: 5,
              name: 5,
              outNets: [4],
              partition: 2,
              area: 5,
            },
          ]}
        />
      </div>
    </div>)


  return (
    <div className="logic-page">
      {/* <div className='app'>
        {<KLVisualizer initialCells={(() => {
          return getMockSG2().map(item => ({
            ...item,
            dv: findNodeDV(item, getMockSG2()),
          }))
        })()} />}
      </div>
       */}
      <div className="app">
        {
          seedData ?
            <SeedGrowthVisualizer
              handleBackToCanvas={handleBackToCanvas}
              initialCells={seedData.nodes}
              wires={seedData.wires}
            />
            :
            <>
              <GateToolbar />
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
                onClear={handleClearAll}
                handleVisualizer={handleVisualizer}
              />
            </>}
      </div>
      {/* <ExportModal
        isOpen={isExportOpen}
        data={exportData}
        onClose={() => setIsExportOpen(false)}
      /> */}
    </div>
  );
}