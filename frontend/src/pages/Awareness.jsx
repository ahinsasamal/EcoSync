import { useEffect, useState } from "react";
import api from "../api";
import Topbar from "../components/Topbar";
import LocationPicker, { showPlace } from "../components/LocationPicker";

const AUD = ["children", "youth", "community", "workers"];
const today = () => new Date().toISOString().slice(0, 10);
const blank = { title: "", audience: "children", place: "", date: today(), notes: "", lat: "", lng: "", locationName: "" };

export default function Awareness() {
  const [data, setData] = useState(null);
  const [places, setPlaces] = useState([]);
  const [form, setForm] = useState(blank);
  const [att, setAtt] = useState({});
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const a = await api.get("/awareness");
      const p = await api.get("/places");
      setData(a.data);
      setPlaces(p.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load programs");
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
      await api.post("/awareness", form);
      setForm(blank);
    }, "Program planned.");
  };

  const finish = p => {
    const n = att[p._id];
    if (n === undefined || n === "") { setError("Type the attendance number first"); return; }
    run(() => api.patch("/awareness/" + p._id + "/done", { attendance: n }), "Program marked as done.");
  };

  const remove = p => {
    
    run(() => api.delete("/awareness/" + p._id), "Program removed.");
  };

  const t = data?.totals || {};
  const by = t.byAudience || {};

  return (
    <>
      <Topbar title="Admin" />
      <div className="page">
        <div className="page-head">
          <div>
            <h1>Awareness programs</h1>
            <p className="muted" style={{ margin: 0 }}>
              Civic sense programs for children, young people and the community.
            </p>
          </div>
        </div>

        {error && <div className="alert" style={{ marginBottom: 24 }}>{error}</div>}
        {msg && <div className="alert" style={{ marginBottom: 24 }}>{msg}</div>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 24 }}>
          {[
            ["Programs", t.count || 0],
            ["Planned", t.planned || 0],
            ["Done", t.done || 0],
            ["People reached", t.attendance || 0]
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
          <div className="panel-head">
            <h3 style={{ margin: 0 }}>Reach by audience</h3>
          </div>
          <div className="panel-body">
            {AUD.map(a => (
              <div key={a} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ textTransform: "capitalize" }}>{a}</span>
                <span className="mono small">{by[a] || 0} people</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><h3 style={{ margin: 0 }}>Programs</h3></div>
          {!data || data.programs.length === 0 ? (
            <div className="empty">No programs yet. Plan one below.</div>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Date</th><th>Program</th><th>Audience</th><th>Location</th><th>Status</th><th>Attendance</th><th></th></tr>
              </thead>
              <tbody>
                {data.programs.map(p => (
                  <tr key={p._id}>
                    <td className="mono small">{new Date(p.date).toLocaleDateString()}</td>
                    <td>{p.title}</td>
                    <td style={{ textTransform: "capitalize" }}>{p.audience}</td>
                    <td>{showPlace(p)}</td>
                    <td><span className={p.status === "Done" ? "tag tag-solid" : "tag"}>{p.status}</span></td>
                    <td className="mono small">{p.status === "Done" ? p.attendance : "-"}</td>
                    <td style={{ textAlign: "right" }}>
                      {p.status === "Planned" && (
                        <><input type="number" min="0" placeholder="Attended" style={{ width: 90, marginRight: 8 }} value={att[p._id] || ""} onChange={e => setAtt({ ...att, [p._id]: e.target.value })} /><button className="btn btn-sm" onClick={() => finish(p)}>Mark done</button></>
                      )}{" "}
                      <button className="btn btn-ghost btn-sm" onClick={() => remove(p)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <form className="panel" onSubmit={add}>
          <div className="panel-head"><h3 style={{ margin: 0 }}>Plan a program</h3></div>
          <div className="panel-body">
            <label className="label" style={{ marginTop: 0 }}>Title</label>
            <input value={form.title} placeholder="Clean school drive"
              onChange={e => setForm({ ...form, title: e.target.value })} />
            <label className="label">Audience</label>
            <select value={form.audience} onChange={e => setForm({ ...form, audience: e.target.value })}>
              {AUD.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
            <LocationPicker value={form} onChange={v => setForm({ ...form, ...v })} />
            <label className="label">Date</label>
            <input type="date" value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })} />
            <label className="label">Notes (optional)</label>
            <input value={form.notes} placeholder="Poster contest, street play"
              onChange={e => setForm({ ...form, notes: e.target.value })} />
            <button className="btn" style={{ marginTop: 14 }} type="submit">Plan program</button>
          </div>
        </form>
      </div>
    </>
  );
}