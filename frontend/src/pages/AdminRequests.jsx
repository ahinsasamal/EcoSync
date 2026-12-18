import { useEffect, useState } from "react";
import api from "../api";
import Topbar from "../components/Topbar";
import { showPlace } from "../components/LocationPicker";

const TABS = [
  { key: "suggestion", label: "Suggestions", empty: "No suggestions yet." },
  { key: "drain", label: "Drain reports", empty: "No drain reports yet." }
];
const up = () => window.scrollTo({ top: 0, behavior: "smooth" });

export default function AdminRequests() {
  const [data, setData] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [sel, setSel] = useState({});
  const [tab, setTab] = useState("suggestion");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const a = await api.get("/issues");
      const w = await api.get("/issues/workers");
      setData(a.data);
      setWorkers(w.data);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load requests");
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
    } catch (e) {
      setError(e.response?.data?.message || "Something went wrong");
      up();
    }
  };

  const assign = i => {
    const worker = sel[i._id] || (workers[0] && workers[0]._id);
    run(() => api.patch("/issues/" + i._id + "/assign", { worker }), "Sanctioned and assigned.");
  };
  const reject = i => run(() => api.patch("/issues/" + i._id + "/reject"), "Request rejected.");

  const t = data?.totals || {};
  const all = data?.items || [];
  const current = TABS.find(x => x.key === tab);
  const items = all.filter(i => i.category === tab);
  const pending = c => all.filter(i => i.category === c && i.status === "Pending").length;

  return (
    <>
      <Topbar title="Admin" />
      <div className="page">
        <div className="page-head">
          <div>
            <h1>Citizen requests</h1>
            <p className="muted" style={{ margin: 0 }}>
              Review each request, then sanction it and assign the respective worker.
            </p>
          </div>
        </div>

        {error && <div className="alert" style={{ marginBottom: 24 }}>{error}</div>}
        {msg && <div className="alert" style={{ marginBottom: 24 }}>{msg}</div>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 24 }}>
          {[
            ["Requests", t.total || 0],
            ["Pending", t.pending || 0],
            ["Assigned", t.assigned || 0],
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

        <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
          {TABS.map(x => (
            <button key={x.key} className={tab === x.key ? "btn" : "btn btn-ghost"} onClick={() => setTab(x.key)}>
              {x.label} ({pending(x.key)} pending)
            </button>
          ))}
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3 style={{ margin: 0 }}>{current.label}</h3>
            <span className="mono small muted">{items.length} total</span>
          </div>
          {items.length === 0 ? (
            <div className="empty">{current.empty}</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="table">
                <thead>
                  <tr><th>Date</th><th>Request</th><th>Location</th><th>Citizen</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {items.map(i => (
                    <tr key={i._id}>
                      <td className="mono small">{new Date(i.createdAt).toLocaleDateString()}</td>
                      <td>
                        {i.title}
                        <div className="small muted" style={{ textTransform: "capitalize" }}>{i.kind}</div>
                        {i.description && <div className="small muted">{i.description}</div>}
                        {i.imageUrl && (
                          <img className="thumb" style={{ marginTop: 6 }} src={"http://localhost:5000" + i.imageUrl} alt="" />
                        )}
                      </td>
                      <td>{showPlace(i)}</td>
                      <td>{i.user ? i.user.name : "-"}</td>
                      <td>
                        <span className={i.status === "Done" ? "tag tag-solid" : i.status === "Rejected" ? "tag tag-dim" : "tag"}>
                          {i.status}
                        </span>
                      </td>
                      <td style={{ minWidth: 230 }}>
                        {i.status === "Pending" ? (
                          <>
                            <select style={{ marginBottom: 8 }} value={sel[i._id] || (workers[0] && workers[0]._id) || ""}
                              onChange={e => setSel({ ...sel, [i._id]: e.target.value })}>
                              {workers.length === 0 && <option value="">No workers</option>}
                              {workers.map(w => <option key={w._id} value={w._id}>{w.name} ({w.email})</option>)}
                            </select>
                            <button className="btn btn-sm" disabled={workers.length === 0} onClick={() => assign(i)}>
                              Sanction and assign
                            </button>{" "}
                            <button className="btn btn-ghost btn-sm" onClick={() => reject(i)}>Reject</button>
                          </>
                        ) : (
                          <span className="small">
                            {i.assignedTo ? "Worker: " + i.assignedTo.name : "-"}
                            {i.status === "Done" && i.workerNote ? " | Note: " + i.workerNote : ""}
                          </span>
                        )}
                      </td>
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