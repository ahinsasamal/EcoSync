import { useEffect, useState } from "react";
import api from "../api";
import Topbar from "../components/Topbar";
import AdminMap from "../components/AdminMap";
import RoutePanel from "../components/RoutePanel";

export default function Admin() {
  const [bins, setBins] = useState([]);
  const [hotspots, setHotspots] = useState([]);
  const [route, setRoute] = useState({ totalKm: 0, stops: [] });
  const [workers, setWorkers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [b, h, r, w, t] = await Promise.all([
        api.get("/bins"),
        api.get("/complaints/hotspots"),
        api.get("/route"),
        api.get("/tasks/workers"),
        api.get("/tasks")
      ]);
      setBins(b.data);
      setHotspots(h.data);
      setRoute(r.data);
      setWorkers(w.data);
      setTasks(t.data);
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || "Could not load data");
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, []);

  const assign = async (stop, workerId) => {
    try {
      await api.post("/tasks", { type: stop.type, targetId: stop.id, workerId });
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not assign");
    }
  };

  const open = tasks.filter(t => t.status === "Assigned");
  const assignedIds = open.map(t => t.target?._id);
  const needCollect = bins.filter(b => b.fillLevel >= 81).length;
  const openSpots = hotspots.filter(h => h.status !== "Resolved").length;

  const label = t =>
    t.type === "Bin"
      ? t.target?.binId
      : "Hotspot, " + t.target?.reportCount + " reports";

  return (
    <>
      <Topbar title="Admin" />
      <div className="page">
        <div className="page-head">
          <div>
            <h1>Operations</h1>
            <p className="muted" style={{ margin: 0 }}>
              Live bin levels, citizen hotspots and the collection route.
            </p>
          </div>
          
        </div>

        {error && <div className="alert" style={{ marginBottom: 24 }}>{error}</div>}

        <div className="stats">
          <div className="stat"><span className="label">Bins to collect</span><b>{needCollect}</b></div>
          <div className="stat"><span className="label">Open hotspots</span><b>{openSpots}</b></div>
          <div className="stat"><span className="label">Route stops</span><b>{route.stops.length}</b></div>
          <div className="stat"><span className="label">Route length</span><b>{route.totalKm} km</b></div>
          <div className="stat"><span className="label">Open tasks</span><b>{open.length}</b></div>
        </div>

        <AdminMap bins={bins} hotspots={hotspots} stops={route.stops} />

        <RoutePanel
          route={route}
          workers={workers}
          assignedIds={assignedIds}
          onAssign={assign}
        />

        <div className="panel">
          <div className="panel-head"><h3 style={{ margin: 0 }}>Open tasks</h3></div>
          {open.length === 0 ? (
            <div className="empty">No open tasks.</div>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Target</th><th>Assigned to</th><th>Status</th></tr>
              </thead>
              <tbody>
                {open.map(t => (
                  <tr key={t._id}>
                    <td>{label(t)}</td>
                    <td>{t.assignedTo?.name}</td>
                    <td><span className="tag">{t.status}</span></td>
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