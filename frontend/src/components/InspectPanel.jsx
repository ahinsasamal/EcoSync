import { useState } from "react";
import api from "../api";

export default function InspectPanel({ place, items, onClose, onSaved }) {
  const [checks, setChecks] = useState({});
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const passed = items.filter(i => checks[i]).length;
  const total = items.length || 1;

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await api.post("/places/" + place._id + "/inspections", { checks, note });
      onSaved();
    } catch (e) {
      setError(e.response?.data?.message || "Could not save the inspection");
    }
    setBusy(false);
  };

  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h3 style={{ margin: 0 }}>Inspection: {place.name}</h3>
          <span className="mono small muted">
            {passed} of {items.length} passed / score {Math.round((100 * passed) / total)}
          </span>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>Close</button>
      </div>
      <div className="panel-body">
        {items.map(i => (
          <label key={i} className="tick">
            <input
              type="checkbox"
              checked={!!checks[i]}
              onChange={e => setChecks({ ...checks, [i]: e.target.checked })}
            />
            {i}
          </label>
        ))}
        <label className="label">Note</label>
        <textarea rows="2" value={note} onChange={e => setNote(e.target.value)} />
        {error && <div className="alert">{error}</div>}
        <button className="btn" style={{ marginTop: 16 }} disabled={busy} onClick={save}>
          {busy ? "Saving..." : "Save inspection"}
        </button>
      </div>
    </div>
  );
}