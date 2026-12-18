import { useEffect, useState } from "react";
import api from "../api";
import Topbar from "../components/Topbar";
import LocationPicker, { showPlace } from "../components/LocationPicker";

const KINDS = ["bin", "bench", "signage", "water tap", "toilet", "lighting", "other"];
const blank = { title: "", kind: "bin", place: "", note: "", lat: "", lng: "", locationName: "" };

export default function Suggestions() {
  const [data, setData] = useState(null);
  const [places, setPlaces] = useState([]);
  const [form, setForm] = useState(blank);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const a = await api.get("/suggestions");
      const p = await api.get("/places");
      setData(a.data);
      setPlaces(p.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load suggestions");
    }
  };

  useEffect(() => { load(); }, []);

  const run = async (fn, okMsg) => {
    setMsg("");
    setError("");
    try {
      await fn(); window.scrollTo({ top: 0, behavior: "smooth" });
      setMsg(okMsg);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong"); window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const add = e => {
    e.preventDefault();
    run(async () => {
      await api.post("/suggestions", form);
      setForm(blank);
    }, "Suggestion added.");
  };

  const setStatus = (s, status) =>
    run(() => api.patch("/suggestions/" + s._id + "/status", { status }), "Marked as " + status + ".");

  const remove = s => run(() => api.delete("/suggestions/" + s._id), "Suggestion removed.");

  const t = data?.totals || {};

  return (
    <>
      <Topbar title="Admin" />
      <div className="page">
        <div className="page-head">
          <div>
            <h1>Infrastructure suggestions</h1>
            <p className="muted" style={{ margin: 0 }}>
              Ideas for bins, benches, signs and other accessories that support cleanliness.
            </p>
          </div>
        </div>

        {error && <div className="alert" style={{ marginBottom: 24 }}>{error}</div>}
        {msg && <div className="alert" style={{ marginBottom: 24 }}>{msg}</div>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 24 }}>
          {[
            ["Suggestions", t.total || 0],
            ["Proposed", t.proposed || 0],
            ["Approved", t.approved || 0],
            ["Done", t.done || 0]
          ].map(([label, value]) => (
            <div className="panel" key={label} style={{ margin: 0 }}>
              <div className="panel-body">
                <span className="label" style={{ marginTop: 0 }}>{label}</span>
                <h2 style={{ margin: "6px 0 0" }}>{value}</h2>
              </div>
            </div>
          ))}
        </div>

        <div className="panel">
          <div className="panel-head"><h3 style={{ margin: 0 }}>All suggestions</h3></div>
          {!data || data.items.length === 0 ? (
            <div className="empty">No suggestions yet. Add one below.</div>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Date</th><th>Idea</th><th>Type</th><th>Location</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {data.items.map(s => (
                  <tr key={s._id}>
                    <td className="mono small">{new Date(s.createdAt).toLocaleDateString()}</td>
                    <td>{s.title}{s.note ? " - " + s.note : ""}</td>
                    <td style={{ textTransform: "capitalize" }}>{s.kind}</td>
                    <td>{showPlace(s)}</td>
                    <td><span className={s.status === "Done" ? "tag tag-solid" : "tag"}>{s.status}</span></td>
                    <td style={{ textAlign: "right" }}>
                      {s.status === "Proposed" && (
                        <button className="btn btn-sm" onClick={() => setStatus(s, "Approved")}>Approve</button>
                      )}
                      {s.status === "Approved" && (
                        <button className="btn btn-sm" onClick={() => setStatus(s, "Done")}>Mark done</button>
                      )}{" "}
                      <button className="btn btn-ghost btn-sm" onClick={() => remove(s)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <form className="panel" onSubmit={add}>
          <div className="panel-head"><h3 style={{ margin: 0 }}>Add a suggestion</h3></div>
          <div className="panel-body">
            <label className="label" style={{ marginTop: 0 }}>Idea</label>
            <input value={form.title} placeholder="Two more bins near the gate"
              onChange={e => setForm({ ...form, title: e.target.value })} />
            <label className="label">Type</label>
            <select value={form.kind} onChange={e => setForm({ ...form, kind: e.target.value })}>
              {KINDS.map(k => <option key={k} value={k}>{k}</option>)}
            </select>
            <LocationPicker value={form} onChange={v => setForm({ ...form, ...v })} />
            <label className="label">Note (optional)</label>
            <input value={form.note} placeholder="Why is it needed?"
              onChange={e => setForm({ ...form, note: e.target.value })} />
            <button className="btn" style={{ marginTop: 14 }} type="submit">Add suggestion</button>
          </div>
        </form>
      </div>
    </>
  );
}