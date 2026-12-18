import { useEffect, useRef, useState } from "react";
import api from "../api";
import Topbar from "../components/Topbar";
import ReportList from "../components/ReportList";
import MapModal from "../components/MapModal";

export default function Citizen() {
  const [form, setForm] = useState({ description: "", category: "garbage" });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileRef = useRef(null);
  const [coords, setCoords] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState([]);

  const load = async () => {
    const { data } = await api.get("/complaints/my");
    setList(data);
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!image) { setPreview(null); return; }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const getLocation = () => {
    setError("");
    if (!navigator.geolocation) return setError("Location is not supported");
    navigator.geolocation.getCurrentPosition(
      pos => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setError("Could not get location. Allow location access, or choose a location on the map.")
    );
  };

  const submit = async e => {
    e.preventDefault();
    setMsg("");
    setError("");
    if (!coords) return setError("Set your location first");

    const fd = new FormData();
    fd.append("description", form.description);
    fd.append("category", form.category);
    fd.append("lat", coords.lat);
    fd.append("lng", coords.lng);
    if (image) fd.append("image", image);

    setBusy(true);
    try {
      const { data } = await api.post("/complaints", fd);
      const n = data.hotspot.reportCount;
      setMsg(n > 1
        ? "Submitted. " + n + " reports now point to this spot, so its priority is higher."
        : "Submitted. Thank you.");
      setForm({ description: "", category: "garbage" });
      setImage(null);
      if (fileRef.current) fileRef.current.value = "";
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit the report");
    }
    setBusy(false);
  };

  return (
    <>
      <Topbar title="Citizen" />
      <div className="page">
        <div className="page-head">
          <div>
            <h1>Report an issue</h1>
          </div>
        </div>

        <form className="panel" style={{ maxWidth: 560 }} onSubmit={submit}>
          <div className="panel-body">
            {error && <div className="alert" style={{ marginTop: 0 }}>{error}</div>}
            {msg && <div className="alert" style={{ marginTop: 0 }}>{msg}</div>}

            <label className="label" style={{ marginTop: error || msg ? 16 : 0 }}>
              Category
            </label>
            <select
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
            >
              <option value="garbage">Garbage</option>
              <option value="overflowing bin">Overflowing bin</option>
              <option value="illegal dumping">Illegal dumping</option>
              <option value="other">Other</option>
            </select>

            <label className="label">Description</label>
            <textarea
              rows="3"
              placeholder="What is the problem?"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
            />

            <label className="label">Photo</label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={e => setImage(e.target.files[0] || null)}
            />
            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
              <button type="button" className="btn" onClick={() => fileRef.current && fileRef.current.click()}>
                Choose photo
              </button>
              {preview && (
                <img
                  src={preview}
                  alt="Selected"
                  style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 8, border: "1px solid #d3e5c4" }}
                />
              )}
              <span className="small muted">{image ? image.name : "No photo chosen"}</span>
            </div>

            <label className="label">Location</label>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={getLocation}>
                Use my current location
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowMap(true)}>
                Choose a location
              </button>
            </div>
            <div className="mono small muted" style={{ marginTop: 10 }}>
              {coords
                ? "Location set: " + coords.lat.toFixed(5) + ", " + coords.lng.toFixed(5)
                : "Not set"}
            </div>

            <button className="btn btn-block" type="submit" disabled={busy}>
              {busy ? "Submitting..." : "Submit report"}
            </button>
          </div>
        </form>

        <ReportList list={list} />
      </div>

      {showMap && (
        <MapModal
          initial={coords}
          onClose={() => setShowMap(false)}
          onConfirm={p => { setCoords(p); setShowMap(false); setError(""); }}
        />
      )}
    </>
  );
}