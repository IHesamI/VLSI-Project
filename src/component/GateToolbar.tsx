
const TOOLBAR_GATES = [
  { type: 'NAND', },
  { type: 'NOT', },
  { type: 'NOR', },
];

export default function GateToolbar({ onDragStartGate }) {
  const handleDragStart = (e, type) => {
    e.dataTransfer.setData('text/plain', type);
    e.dataTransfer.effectAllowed = 'copy';
    onDragStartGate?.(type);
  };

  return (
    <div className="toolbar">
      {TOOLBAR_GATES.map(({ type, icon }) => (
        <div
          key={type}
          className="gate-btn"
          draggable
          data-type={type}
          onDragStart={(e) => handleDragStart(e, type)}
        >
         {type}
        </div>
      ))}
    </div>
  );
}