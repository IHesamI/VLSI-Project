
const TOOLBAR_GATES = [
  { type: 'NAND', },
  { type: 'NOT', },
  { type: 'NOR', },
  { type: 'AND', },
  { type: 'OR', },
  { type: 'XOR', },
  { type: 'VDD', },
];

export default function GateToolbar({ onDragStartGate }:{
  onDragStartGate?:(type:any)=>void;
}) {
  const handleDragStart = (e:any, type:any) => {
    e.dataTransfer.setData('text/plain', type);
    e.dataTransfer.effectAllowed = 'copy';
    onDragStartGate?.(type);
  };

  return (
    <div className="toolbar">
      {TOOLBAR_GATES.map(({ type }) => (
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