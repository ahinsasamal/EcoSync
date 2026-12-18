import { useEffect, useState } from "react";
import api from "../api";
import Topbar from "../components/Topbar";

const ago = d => {
  const m = (Date.now() - new Date(d).getTime()) / 60000;
  if (m < 1) return "Just now";
  if (m < 60) return Math.floor(m) + " min ago";
  if (m < 1440) return Math.floor(m / 60) + " h ago";
  return Math.floor(m / 1440) + " d ago";
};

export default function Bins() {
  const [bins, setBins] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const { data } = await api.get("/bins");
      setBins(data);
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || "Could not load bins");
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, []);

  const need = bins.filter(b => b.fillLevel >= 81).length;
  const where = b => {
    const c = b.location && b.location.coordinates;
    return c && c.length === 2 ? c[1].toFixed(4) + ", " + c[0].toFixed(4) : "Not set";
  };

  return (
    <>
      <Topbar title="Admin" />
      <div className="page">
        <div className="page-head">
          <div>
            <h1>Bins</h1>
            <p className="muted" style={{ margin: 0 }}>
              Fill level of every bin. Bins at 81 percent or more join the collection route.
            </p>
          </div>
        </div>

        {error && <div className="alert" style={{ marginBottom: 24 }}>{error}</div>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 24 }}>
          {[["Bins", bins.length], ["Need collection", need], ["Not full yet", bins.length - need]].map(([label, value]) => (
            <div className="panel" key={label} style={{ margin: 0 }}>
              <div className="panel-body">
                <span className="label" style={{ marginTop: 0 }}>{label}</span>
                <h2 style={{ margin: "6px 0 0" }}>{value}</h2>
              </div>
            </div>
          ))}
        </div>

        <div className="panel">
          <div className="panel-head"><h3 style={{ margin: 0 }}>All bins</h3></div>
          {bins.length === 0 ? (
            <div className="empty">No bins yet.</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="table">
                <thead>
                  <tr><th>Bin</th><th>Fill level</th><th>Status</th><th>Location</th><th>Last update</th></tr>
                </thead>
                <tbody>
                  {bins.map(b => (
                    <tr key={b._id}>
                      <td className="mono">{b.binId}</td>
                      <td style={{ minWidth: 160 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ flex: 1, height: 10, background: "#d3e5c4", borderRadius: 5, overflow: "hidden" }}>
                            <div style={{ width: b.fillLevel + "%", height: "100%", background: b.fillLevel >= 81 ? "#e4572e" : "#2c5f2d" }} />
                          </div>
                          <span className="mono small">{b.fillLevel}%</span>
                        </div>
                      </td>
                      <td><span className={b.fillLevel >= 81 ? "tag tag-solid" : "tag"}>{b.status}</span></td>
                      <td className="mono small">{where(b)}</td>
                      <td className="small">{ago(b.lastUpdated)}</td>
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