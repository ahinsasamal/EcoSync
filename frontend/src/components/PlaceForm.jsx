import { useState } from "react";
import api from "../api";
import PickMap from "./PickMap";

const TYPES = [
  "colony", "road", "park", "station", "monument",
  "building", "school", "theatre", "garden", "office"
];

export default function PlaceForm({ spots, onAdded }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("park");
  const [pos, setPos] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setError("");
    if (!pos) return setError("Click the map to choose the location");
    setBusy(true);
    try {
      await api.post("/places", { name, type, lat: pos.lat, lng: pos.lng });
      setName("");
      setPos(null);
      onAdded();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add the place");
    }
    setBusy(false);
  };

  return (
    <form className="panel" onSubmit={submit}>
      <div className="panel-head">
        <h3 style={{ margin: 0 }}>Add a place</h3>
      </div>
      <div className="panel-body">
        <div className="form-row">
          <div>
            <label className="label" style={{ marginTop: 0 }}>Name</label>
            <input
              required
              placeholder="City Park"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="label" style={{ marginTop: 0 }}>Type</label>
            <select value={type} onChange={e => setType(e.target.value)}>
              {TYPES.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <label className="label">Location</label>
        <PickMap value={pos} spots={spots} onPick={setPos} />
        {pos && (
          <p className="mono small muted" style={{ margin: "8px 0 0" }}>
            {pos.lat.toFixed(5)}, {pos.lng.toFixed(5)}
          </p>
        )}

        {error && <div className="alert">{error}</div>}
        <button className="btn" style={{ marginTop: 16 }} disabled={busy}>
          {busy ? "Adding..." : "Add place"}
        </button>
      </div>
    </form>
  );
}