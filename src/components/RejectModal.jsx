import { useEffect, useState } from "react";

// Small pop-up for Reject: type a reason (optional) and confirm.
export default function RejectModal({ item, onClose, onConfirm }) {
  const [reason, setReason] = useState("");

  // Esc closes the pop-up
  useEffect(() => {
    function onKey(e) { if (e.key === "Escape") onClose(); }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Reject this job"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2>Reject this job</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <p className="modal-job">
          <strong>{item.id}</strong> · {item.title}
        </p>

        <label className="field">
          Reason (optional)
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Why is this rejected?"
            autoFocus
          />
        </label>

        <div className="modal-actions">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={() => onConfirm(reason.trim())}>
            Confirm reject
          </button>
        </div>
      </div>
    </div>
  );
}
