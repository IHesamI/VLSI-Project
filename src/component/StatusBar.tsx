import { useRef } from "react";
import SaveExampleButton from "./SaveButton";

export default function StatusBar({
  onClear,
  handleVisualizer,
  onExport,
  onImport,
  onSaveCurrent }: {
    onClear: () => void;
    handleVisualizer: () => void;
    onExport: () => void;
    onImport: (data: any) => void;
    onSaveCurrent: () => void;
  }) {

  const inputRef = useRef<HTMLInputElement>(null);
  const handleUplaodData = () => {
    inputRef.current?.click();
  }

  const handleFileChange = (event: any) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      try {
        // Read the JSON string and parse it
        const jsonData = JSON.parse(reader.result as any);
        onImport(jsonData);
      } catch (error) {
        console.error('Invalid JSON file', error);
      }
    };
    reader.onerror = (e) => {
      console.error('Failed to read the file', e);
    };
    reader.readAsText(file);
  };


  return (
    <div className="status-bar">
      <input style={{ display: 'none' }} type="file" accept=".json" ref={inputRef} onChange={handleFileChange} />
      <div className="left-actions">
        <button type="button" className="btn btn-save" onClick={onSaveCurrent}>
          Save
        </button>
        <button type="button" className="btn btn-clear" onClick={onClear}>
          Clear all
        </button>
        <button type="button" className="btn btn-visualize" onClick={handleVisualizer}>
          Visualize Graph
        </button>
        <button type="button" className="btn btn-import" onClick={handleUplaodData}>
          Import
        </button>
        <button type="button" className="btn btn-export" onClick={onExport}>
          Export
        </button>
      </div>
      <div className="hint">
        <span><kbd>Drag</kbd> gate</span>
        <span><kbd>Click</kbd> output → input</span>
        <span><kbd>Del</kbd> remove wire</span>
        <span><kbd>Double‑click</kbd> gate to rename</span>
      </div>
    </div >
  );
}