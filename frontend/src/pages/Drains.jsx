import { useEffect, useState } from "react";
import api from "../api";
import Topbar from "../components/Topbar";
import LocationPicker, { showPlace } from "../components/LocationPicker";

const KINDS = ["drain", "treatment plant"];
const blank = { name: "", kind: "drain", lat: "", lng: "", locationName: "" };
const up = () => window.scrollTo({ top: 0, behavior: "smooth" });

export default function Drains() {
  const [data, setData] = useState(null);
  const [form, setForm] = useState(blank);
  const [rd, setRd] = useState({});
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const a = await api.get("/drains");
      setData(a.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load drains");
    }
  };

  useEffect(() => { load(); }, []);

  const run = async (fn, okMsg) => {
    setMsg("");
    setError("");
    try {
      await fn();
      setMsg(okMsg);
      up();
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
      up();
    }
  };

  const add = e => {
    e.preventDefault();
    run(async () => {
      await api.post("/drains", form);
      setForm(blank);
    }, "Saved.");
  };

  const addReading = d => {
    const v = rd[d._id] || {};
    if (v.ph === undefined || v.ph === "" || v.turb === undefined || v.turb === "") {
      setError("Type both pH and turbidity first");
      up();
      return;
    }
    run(async () => {
      await api.post("/drains/" + d._id + "/readings", { ph: v.ph, turbidity: v.turb });
      setRd({ ...rd, [d._id]: { ph: "", turb: "" } });
    }, "Reading saved.");
  };

  const remove = d => run(() => api.delete("/drains/" + d._id), "Removed.");

  const setField = (id, key, value) =>
    setRd({ ...rd, [id]: { ...(rd[id] || {}), [key]: value } });

  const t = data?.totals || {};

  return (
    <>
      <Topbar title="Admin" />
      <div className="page">
        <div className="page-head">
          <div>
            <h1>Drain water treatment</h1>
            <p className="muted" style={{ margin: 0 }}>
              Pass when pH is 6.5 to 8.5 and turbidity is 10 NTU or lower.
            </p>
          </div>
        </div>

        {error && <div className="alert" style={{ marginBottom: 24 }}>{error}</div>}
        {msg && <div className="alert" style={{ marginBottom: 24 }}>{msg}</div>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 24 }}>
          {[
            ["Drains", t.drains || 0],
            ["Treatment plants", t.plants || 0],
            ["Readings", t.readings || 0],
            ["Pass rate", (t.rate || 0) + "%"]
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
          <div className="panel-head"><h3 style={{ margin: 0 }}>Drains and treatment plants</h3></div>
          {!data || data.items.length === 0 ? (
            <div className="empty">Nothing recorded yet. Add a drain below.</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th><th>Type</th><th>Location</th><th>Latest pH</th>
                    <th>Turbidity</th><th>Result</th><th>New reading</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map(d => (
                    <tr key={d._id}>
                      <td>{d.name}</td>
                      <td style={{ textTransform: "capitalize" }}>{d.kind}</td>
                      <td>{showPlace(d)}</td>
                      <td className="mono small">{d.latest ? d.latest.ph : "-"}</td>
                      <td className="mono small">{d.latest ? d.latest.turbidity + " NTU" : "-"}</td>
                      <td>
                        {d.latest ? (
                          <span className={d.latest.result === "Pass" ? "tag tag-solid" : "tag"}>{d.latest.result}</span>
                        ) : "-"}
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <input type="number" step="0.1" placeholder="pH" style={{ width: 70, marginRight: 6 }}
                          value={(rd[d._id] && rd[d._id].ph) || ""}
                          onChange={e => setField(d._id, "ph", e.target.value)} />
                        <input type="number" step="0.1" placeholder="NTU" style={{ width: 70, marginRight: 6 }}
                          value={(rd[d._id] && rd[d._id].turb) || ""}
                          onChange={e => setField(d._id, "turb", e.target.value)} />
                        <button className="btn btn-sm" onClick={() => addReading(d)}>Save</button>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => remove(d)}>Remove</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <form className="panel" onSubmit={add}>
          <div className="panel-head"><h3 style={{ margin: 0 }}>Add a drain or treatment plant</h3></div>
          <div className="panel-body">
            <label className="label" style={{ marginTop: 0 }}>Name</label>
            <input value={form.name} placeholder="Main drain near market"
              onChange={e => setForm({ ...form, name: e.target.value })} />
            <label className="label">Type</label>
            <select value={form.kind} onChange={e => setForm({ ...form, kind: e.target.value })}>
              {KINDS.map(k => <option key={k} value={k}>{k}</option>)}
            </select>
            <LocationPicker value={form} onChange={v => setForm({ ...form, ...v })} />
            <button className="btn" style={{ marginTop: 14 }} type="submit">Add</button>
          </div>
        </form>
      </div>
    </>
  );
}