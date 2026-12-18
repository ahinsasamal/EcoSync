import { useEffect, useState } from "react";
import api from "../api";
import Topbar from "../components/Topbar";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "stop", label: "Stops" },
  { key: "job", label: "Jobs" }
];

export default function AdminCompleted() {
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    try {
      const t = await api.get("/tasks");
      const i = await api.get("/issues");
      const tasks = Array.isArray(t.data) ? t.data : [];
      const issues = i.data && i.data.items ? i.data.items : [];

      const stops = tasks
        .filter(x => x.status === "Completed")
        .map(x => ({
          id: x._id,
          group: "stop",
          kind: x.type,
          what:
            x.type === "Bin"
              ? (x.target && x.target.binId) || "Bin"
              : "Hotspot" + (x.target ? " (" + x.target.reportCount + " reports)" : ""),
          worker: x.assignedTo ? x.assignedTo.name : "-",
          photo: x.afterPhotoUrl,
          note: "",
          when: x.completedAt
        }));

      const jobs = issues
        .filter(x => x.status === "Done")
        .map(x => ({
          id: x._id,
          group: "job",
          kind: x.category === "drain" ? "Drain" : "Suggestion",
          what: x.title,
          worker: x.assignedTo ? x.assignedTo.name : "-",
          photo: x.afterPhotoUrl,
          note: x.workerNote,
          when: x.completedAt
        }));

      setRows([...stops, ...jobs].sort((a, b) => new Date(b.when) - new Date(a.when)));
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || "Could not load completed work");
    }
    setLoaded(true);
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 15000);
    return () => clearInterval(timer);
  }, []);

  const shown = rows.filter(r => filter === "all" || r.group === filter);
  const count = g => rows.filter(r => r.group === g).length;
  const withPhoto = rows.filter(r => r.photo).length;

  return (
    <>
      <Topbar title="Admin" />
      <div className="page">
        <div className="page-head">
          <div>
            <h1>Completed work</h1>
            <p className="muted" style={{ margin: 0 }}>
              Every finished stop and job, with the worker and the proof photo.
            </p>
          </div>
          <span className="mono small muted">Auto-refresh 15s</span>
        </div>

        {error && <div className="alert" style={{ marginBottom: 24 }}>{error}</div>}

        <div className="stats">
          <div className="stat"><span className="label">Completed</span><b>{rows.length}</b></div>
          <div className="stat"><span className="label">Stops</span><b>{count("stop")}</b></div>
          <div className="stat"><span className="label">Jobs</span><b>{count("job")}</b></div>
          <div className="stat"><span className="label">With photo</span><b>{withPhoto}</b></div>
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
          {FILTERS.map(f => (
            <button key={f.key} className={filter === f.key ? "btn" : "btn btn-ghost"}
              onClick={() => setFilter(f.key)}>
              {f.label}
            </button>
          ))}
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3 style={{ margin: 0 }}>Finished</h3>
            <span className="mono small muted">{shown.length} shown</span>
          </div>
          {shown.length === 0 ? (
            <div className="empty">
              {loaded ? "Nothing completed yet." : "Loading..."}
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Finished</th>
                    <th>Type</th>
                    <th>Work</th>
                    <th>Worker</th>
                    <th>Proof</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map(r => (
                    <tr key={r.group + r.id}>
                      <td className="mono small">
                        {r.when ? new Date(r.when).toLocaleString() : "-"}
                      </td>
                      <td>
                        <span className={r.group === "stop" ? "tag tag-solid" : "tag"}>{r.kind}</span>
                      </td>
                      <td>{r.what}</td>
                      <td>{r.worker}</td>
                      <td>
                        {r.photo ? (
                          <a href={"http://localhost:5000" + r.photo} target="_blank" rel="noreferrer">
                            <img className="thumb" src={"http://localhost:5000" + r.photo} alt="" />
                          </a>
                        ) : (
                          <span className="small muted">No photo</span>
                        )}
                      </td>
                      <td className="small">{r.note || "-"}</td>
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