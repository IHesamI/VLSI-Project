import type { localItems } from '../utils/types';

export default function Examples({
  savedItems,
  handleSetExample,
  handleRemoveExample,
}: {
  savedItems: localItems[];
  handleSetExample: (example: localItems) => void;
  handleRemoveExample: (index: number) => void;
}) {
  if (savedItems.length === 0) {
    return <p className="examples-empty">No saved examples yet.</p>;
  }

  return (
    <div className="examples-list">
      {savedItems.map((item, index) => (
        <div key={index} className="example-item">
          <button
            type="button"
            className="btn btn-example"
            onClick={() => handleSetExample(item)}
            title="Load this example"
          >
            Example {index + 1}
          </button>
          <span
            onClick={() => handleRemoveExample(index)}
            title="Delete this example"
            aria-label={`Delete example ${index + 1}`}
          >
            ❌
          </span>
        </div>
      ))}
    </div>
  );
}