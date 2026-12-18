import { useEffect, useState } from "react";
import api from "../api";
import Topbar from "../components/Topbar";

const CATS = ["organic", "plastic", "paper", "metal"];
const today = () => new Date().toISOString().slice(0, 10);

export default function Waste() {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ category: "plastic", kg: "", date: today() });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get("/waste/summary");
      setData(data);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load waste data");
    }
  };

  useEffect(() => { load(); }, []);

  const add = async e => {
    e.preventDefault();
    setMsg("");
    setError("");
    setBusy(true);
    try {
      await api.post("/waste", form);
      setMsg("Entry added.");
      setForm({ ...form, kg: "" });
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add the entry");
    }
    setBusy(false);
  };

  const sample = async () => {
    setMsg("");
    setError("");
    try {
      const { data } = await api.post("/waste/sample");
      setMsg(data.added + " sample entries added.");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add sample data");
    }
  };

  const totals = data?.totals || {};
  const max = Math.max(1, ...CATS.map(c => totals[c] || 0));

  return (
    <>
      <Topbar title="Admin" />
      <div className="page">
        <div className="page-head">
          <div>
            <h1>Waste dashboard</h1>
            <p className="muted" style={{ margin: 0 }}>
              Volumes by category and recycling rate. Recycled = plastic + paper + metal.
            </p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={sample}>Add sample data</button>
        </div>

        {error && <div className="alert" style={{ marginBottom: 24 }}>{error}</div>}
        {msg && <div className="alert" style={{ marginBottom: 24 }}>{msg}</div>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 24 }}>
          {CATS.map(c => (
            <div className="panel" key={c} style={{ margin: 0 }}>
              <div className="panel-body">
                <span className="label" style={{ marginTop: 0, textTransform: "capitalize" }}>{c}</span>
                <h2 style={{ margin: "6px 0 0" }}>{totals[c] || 0} kg</h2>
              </div>
            </div>
          ))}
          <div className="panel" style={{ margin: 0 }}>
            <div className="panel-body">
              <span className="label" style={{ marginTop: 0 }}>Recycling rate</span>
              <h2 style={{ margin: "6px 0 0" }}>{data?.rate || 0}%</h2>
              <span className="mono small muted">
                {data?.recycled || 0} of {data?.total || 0} kg
              </span>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3 style={{ margin: 0 }}>Volume by category</h3>
            <span className="mono small muted">{data?.total || 0} kg total</span>
          </div>
          <div className="panel-body">
            {CATS.map(c => (
              <div key={c} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
                <span className="mono small" style={{ width: 70, textTransform: "capitalize" }}>{c}</span>
                <div style={{ flex: 1, height: 18, background: "rgba(128,128,128,0.18)" }}>
                  <div style={{ width: ((totals[c] || 0) / max) * 100 + "%", height: "100%", background: "currentColor" }} />
                </div>
                <span className="mono small" style={{ width: 70, textAlign: "right" }}>{totals[c] || 0} kg</span>
              </div>
            ))}
          </div>
        </div>

        <form className="panel" onSubmit={add}>
          <div className="panel-head"><h3 style={{ margin: 0 }}>Log waste</h3></div>
          <div className="panel-body">
            <label className="label" style={{ marginTop: 0 }}>Category</label>
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              {CATS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <label className="label">Amount (kg)</label>
            <input type="number" min="0" step="0.1" value={form.kg}
              onChange={e => setForm({ ...form, kg: e.target.value })} />
            <label className="label">Date</label>
            <input type="date" value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })} />
            <button className="btn" style={{ marginTop: 14 }} type="submit" disabled={busy}>
              {busy ? "Saving..." : "Add entry"}
            </button>
          </div>
        </form>

        <div className="panel">
          <div className="panel-head"><h3 style={{ margin: 0 }}>Recent entries</h3></div>
          {!data || data.recent.length === 0 ? (
            <div className="empty">No entries yet. Add one above or use sample data.</div>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Date</th><th>Category</th><th>Amount</th></tr>
              </thead>
              <tbody>
                {data.recent.map(r => (
                  <tr key={r._id}>
                    <td className="mono small">{new Date(r.date).toLocaleDateString()}</td>
                    <td style={{ textTransform: "capitalize" }}>{r.category}</td>
                    <td className="mono small">{r.kg} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}