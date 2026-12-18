import { useEffect, useRef, useState } from "react";
import api from "../api";
import Topbar from "../components/Topbar";
import LocationField, { showPlace } from "../components/LocationField";

const CONFIG = {
  suggestion: {
    heading: "Suggestions",
    intro: "Ask for something that would keep your area cleaner, such as a bin, bench, sign, tap, toilet or light.",
    kinds: ["bin", "bench", "signage", "water tap", "toilet", "lighting", "other"],
    sent: "Suggestion sent. The admin will review it and assign a worker.",
    empty: "You have not sent any suggestion yet.",
    listTitle: "My suggestions"
  },
  drain: {
    heading: "Drains",
    intro: "Report a blocked or overflowing drain, dirty water, a bad smell or a broken cover.",
    kinds: ["blocked drain", "overflowing drain", "dirty water", "bad smell", "broken cover", "other"],
    sent: "Drain problem sent. The admin will review it and assign a worker.",
    empty: "You have not reported any drain problem yet.",
    listTitle: "My drain reports"
  }
};
const up = () => window.scrollTo({ top: 0, behavior: "smooth" });

export default function CitizenRequests({ category }) {
  const cfg = CONFIG[category];
  const blank = { category, kind: cfg.kinds[0], title: "", description: "", lat: "", lng: "", locationName: "" };
  const [form, setForm] = useState(blank);
  const [image, setImage] = useState(null);
  const fileRef = useRef(null);
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get("/issues/my");
      setList(data.filter(r => r.category === category));
    } catch (e) {
      setError(e.response?.data?.message || "Could not load your requests");
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async e => {
    e.preventDefault();
    setMsg("");
    setError("");
    if (!form.title.trim()) { setError("Enter a short title"); up(); return; }
    if (form.lat === "" && !form.locationName.trim()) {
      setError("Set the location with one of the location buttons, or type the area");
      up();
      return;
    }
    const fd = new FormData();
    ["category", "kind", "title", "description", "locationName"].forEach(k => fd.append(k, form[k]));
    if (form.lat !== "") { fd.append("lat", form.lat); fd.append("lng", form.lng); }
    if (image) fd.append("image", image);

    setBusy(true);
    try {
      await api.post("/issues", fd);
      setMsg(cfg.sent);
      setForm(blank);
      setImage(null);
      if (fileRef.current) fileRef.current.value = "";
      up();
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not send the request");
      up();
    }
    setBusy(false);
  };

  return (
    <>
      <Topbar title="Citizen" />
      <div className="page">
        <div className="page-head">
          <div>
            <h1>{cfg.heading}</h1>
            <p className="muted" style={{ margin: 0 }}>{cfg.intro}</p>
          </div>
        </div>

        {error && <div className="alert" style={{ marginBottom: 24 }}>{error}</div>}
        {msg && <div className="alert" style={{ marginBottom: 24 }}>{msg}</div>}

        <form className="panel" style={{ maxWidth: 640 }} onSubmit={submit}>
          <div className="panel-body">
            <label className="label" style={{ marginTop: 0 }}>Type</label>
            <select value={form.kind} onChange={e => setForm({ ...form, kind: e.target.value })}>
              {cfg.kinds.map(k => <option key={k} value={k}>{k}</option>)}
            </select>

            <label className="label">Title</label>
            <input value={form.title} placeholder="Enter a short title"
              onChange={e => setForm({ ...form, title: e.target.value })} />

            <label className="label">Details (optional)</label>
            <textarea rows="3" placeholder="Describe it" value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} />

            <label className="label">Photo (optional)</label>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }}
              onChange={e => setImage(e.target.files[0] || null)} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
              <button type="button" className="btn" onClick={() => fileRef.current && fileRef.current.click()}>
                Choose photo
              </button>
              <span className="small muted">{image ? image.name : "No photo chosen"}</span>
            </div>

            <LocationField value={form} onChange={v => setForm(f => ({ ...f, ...v }))} />

            <button className="btn btn-block" type="submit" disabled={busy}>
              {busy ? "Sending..." : "Send"}
            </button>
          </div>
        </form>

        <div className="panel">
          <div className="panel-head">
            <h3 style={{ margin: 0 }}>{cfg.listTitle}</h3>
            <span className="mono small muted">{list.length} total</span>
          </div>
          {list.length === 0 ? (
            <div className="empty">{cfg.empty}</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="table">
                <thead>
                  <tr><th>Date</th><th>Request</th><th>Location</th><th>Status</th><th>Worker</th></tr>
                </thead>
                <tbody>
                  {list.map(r => (
                    <tr key={r._id}>
                      <td className="mono small">{new Date(r.createdAt).toLocaleDateString()}</td>
                      <td>{r.title}<div className="small muted" style={{ textTransform: "capitalize" }}>{r.kind}</div></td>
                      <td>{showPlace(r)}</td>
                      <td>
                        <span className={r.status === "Done" ? "tag tag-solid" : r.status === "Rejected" ? "tag tag-dim" : "tag"}>
                          {r.status}
                        </span>
                      </td>
                      <td>{r.assignedTo ? r.assignedTo.name : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}