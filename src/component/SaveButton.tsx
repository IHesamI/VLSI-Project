
export default function SaveExampleButton({
  onSave,
}: {
  onSave: () => void;
}) {

  return (
    <button type="button" className="btn btn-save" onClick={onSave}>
      Save
    </button>
  );
}