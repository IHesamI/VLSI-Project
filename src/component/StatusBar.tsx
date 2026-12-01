export default function StatusBar({ onClear, handleVisualizer }) {
  return (
    <div className="status-bar">
      <div className="left-actions">
        <button type="button" className="btn btn-clear" onClick={onClear}>
           Clear all
        </button>
        <button type="button" className="btn btn-export" onClick={handleVisualizer}>
          Visualize Graph
        </button>
      </div>
      <div className="hint">
        <span><kbd>Drag</kbd> gate</span>
        <span><kbd>Click</kbd> output → input</span>
        <span><kbd>Del</kbd> remove wire</span>
        <span><kbd>Double‑click</kbd> gate to rename</span>
      </div>
    </div>
  );
}