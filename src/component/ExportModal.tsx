// src/components/ExportModal.jsx
import React, { useState } from 'react';

export default function ExportModal({ isOpen, data, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const jsonString = JSON.stringify(data, null, 2);

  const handleCopy = () => {
    navigator.clipboard
      .writeText(jsonString)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => {
        window.alert('Could not copy. Please select and copy manually.');
      });
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'logic-nodes.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="modal-overlay open"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <h2>
          📦 Exported nodes
          <button type="button" onClick={onClose} aria-label="Close modal">
            ×
          </button>
        </h2>
        <pre>{jsonString}</pre>
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-clear"
            style={{ background: '#89b4fa', borderColor: '#b4c9ff' }}
            onClick={handleCopy}
          >
            {copied ? '✅ Copied!' : '📋 Copy JSON'}
          </button>
          <button
            type="button"
            className="btn"
            style={{ background: '#f9e2af', borderColor: '#fde68a' }}
            onClick={handleDownload}
          >
            ⬇️ Download
          </button>
        </div>
      </div>
    </div>
  );
}