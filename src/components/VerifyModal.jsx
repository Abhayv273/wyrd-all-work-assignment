import { useEffect, useState } from "react";
import {
  generateKey, sendKeyByEmail, formatKey, cleanKey,
  emailFor, maskEmail, KEY_LIFETIME_MS, MAX_TRIES,
} from "../mail.js";

// Pop-up used for Done / Reject.
// Step 1: choose who you are  ->  a key is emailed.
// Step 2: type the key (+ a reason)  ->  the decision is saved.
export default function VerifyModal({ item, action, people, onClose, onConfirm }) {
  const [step, setStep] = useState("who"); // "who" | "key"
  const [personId, setPersonId] = useState(people[0]?.initials || "");
  const [sending, setSending] = useState(false);

  const [secret, setSecret] = useState("");     // the real key (kept in memory only)
  const [mail, setMail] = useState(null);       // the demo email we show
  const [expiresAt, setExpiresAt] = useState(0);
  const [typed, setTyped] = useState("");
  const [reason, setReason] = useState("");
  const [tries, setTries] = useState(0);
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());

  const person = people.find((p) => p.initials === personId);
  const isReject = action === "rejected";
  const title = isReject ? "Reject this job" : "Mark this job as done";

  // Esc closes the pop-up
  useEffect(() => {
    function onKey(e) { if (e.key === "Escape") onClose(); }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Countdown clock while waiting for the key to be typed
  useEffect(() => {
    if (step !== "key") return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [step]);

  const secondsLeft = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const expired = step === "key" && secondsLeft === 0;

  async function sendKey() {
    setSending(true);
    setError("");
    const key = generateKey();
    const message = await sendKeyByEmail({ to: emailFor(person), key, item, action });
    setSecret(key);
    setMail(message);
    setExpiresAt(Date.now() + KEY_LIFETIME_MS);
    setNow(Date.now());
    setTyped("");
    setTries(0);
    setSending(false);
    setStep("key");
  }

  function confirm() {
    if (expired) return setError("This key has expired. Please send a new one.");
    if (cleanKey(typed) !== secret) {
      const used = tries + 1;
      setTries(used);
      if (used >= MAX_TRIES) {
        setStep("who");
        setSecret("");
        return setError("Too many wrong tries. Send a new key to continue.");
      }
      return setError(`Wrong key. ${MAX_TRIES - used} ${MAX_TRIES - used === 1 ? "try" : "tries"} left.`);
    }
    onConfirm({ by: person.name, initials: person.initials, reason: reason.trim() });
  }

  const canConfirm = cleanKey(typed).length === 6 && (!isReject || reason.trim().length > 0);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <p className="modal-job">
          <strong>{item.id}</strong> · {item.title}
        </p>

        {error && <p className="modal-error" role="alert">{error}</p>}

        {step === "who" && (
          <>
            <label className="field">
              Who are you?
              <select value={personId} onChange={(e) => setPersonId(e.target.value)}>
                {people.map((p) => (
                  <option key={p.initials} value={p.initials}>{p.name} ({p.role})</option>
                ))}
              </select>
            </label>
            <p className="modal-note">
              We will email a one-time key to <strong>{maskEmail(emailFor(person))}</strong>.
              Only the person who gets the key can confirm, and every decision is logged.
            </p>
            <div className="modal-actions">
              <button className="btn" onClick={onClose}>Cancel</button>
              <button className="btn btn-primary" onClick={sendKey} disabled={sending}>
                {sending ? "Sending…" : "Send key by email"}
              </button>
            </div>
          </>
        )}

        {step === "key" && (
          <>
            {/* Demo mailbox: shows the email so you can test without a real inbox */}
            <div className="mailbox">
              <p className="mailbox-tag">Demo mailbox · no real email is sent</p>
              <p><strong>To:</strong> {mail.to}</p>
              <p><strong>Subject:</strong> {mail.subject}</p>
              <p className="mailbox-body">{mail.body}</p>
              <p className="mailbox-key">{formatKey(mail.key)}</p>
            </div>

            <label className="field">
              Type the key
              <input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder="XXX-XXX"
                autoFocus
                autoComplete="off"
                maxLength={7}
                className="key-input"
              />
            </label>

            <label className="field">
              Reason {isReject ? "(required)" : "(optional)"}
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={isReject ? "Why is this rejected?" : "Any note for the team"}
              />
            </label>

            <p className="modal-note">
              {expired
                ? "Key expired."
                : `Key expires in ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}.`}{" "}
              <button className="btn-link" onClick={sendKey} disabled={sending}>Send a new key</button>
            </p>

            <div className="modal-actions">
              <button className="btn" onClick={onClose}>Cancel</button>
              <button
                className={`btn ${isReject ? "btn-danger" : "btn-primary"}`}
                onClick={confirm}
                disabled={!canConfirm || expired}
              >
                {isReject ? "Confirm reject" : "Confirm done"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
