import { useEffect, useState } from "react";
import api from "../api";
import Topbar from "../components/Topbar";
import PlaceForm from "../components/PlaceForm";
import InspectPanel from "../components/InspectPanel";
import ActivityPanel from "../components/ActivityPanel";

const age = h =>
  h <= 0 ? "-" : h < 48 ? Math.round(h) + " h" : Math.round(h / 24) + " d";

export default function Places() {
  const [places, setPlaces] = useState([]);
  const [lists, setLists] = useState({});
  const [spots, setSpots] = useState([]);
  const [inspecting, setInspecting] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [p, c, h] = await Promise.all([
        api.get("/places"),
        api.get("/places/checklists"),
        api.get("/complaints/hotspots")
      ]);
      setPlaces(p.data.sort((a, b) => a.score - b.score));
      setLists(c.data);
      setSpots(h.data.filter(x => x.status !== "Resolved"));
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || "Could not load places");
    }
  };

  useEffect(() => { load(); }, []);

  const remove = async p => {
    if (!window.confirm("Remove " + p.name + "?")) return;
    await api.delete("/places/" + p._id);
    load();
  };

  const avg = places.length
    ? Math.round(places.reduce((s, p) => s + p.score, 0) / places.length)
    : 0;
  const linked = places.reduce((s, p) => s + p.openHotspots, 0);

  return (
    <>
      <Topbar title="Admin" />
      <div className="page">
        <div className="page-head">
          <div>
            <h1>Places and zones</h1>
            <p className="muted" style={{ margin: 0 }}>
              Score = latest inspection score minus penalties for open hotspots and
              their age. The lowest scores are listed first.
            </p>
          </div>
        </div>

        {error && <div className="alert" style={{ marginBottom: 24 }}>{error}</div>}

        <div className="stats">
          <div className="stat"><span className="label">Places</span><b>{places.length}</b></div>
          <div className="stat"><span className="label">Average score</span><b>{avg}</b></div>
          <div className="stat">
            <span className="label">Lowest score</span>
            <b>{places.length ? places[0].score : "-"}</b>
          </div>
          <div className="stat"><span className="label">Linked hotspots</span><b>{linked}</b></div>
        </div>

        {inspecting && (
          <InspectPanel
            place={inspecting}
            items={lists[inspecting.type] || []}
            onClose={() => setInspecting(null)}
            onSaved={() => { setInspecting(null); load(); }}
          />
        )}

        <div className="panel">
          <div className="panel-head">
            <h3 style={{ margin: 0 }}>Cleanliness ranking</h3>
          </div>
          {places.length === 0 ? (
            <div className="empty">No places yet. Add one below.</div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Place</th>
                  <th>Type</th>
                  <th>Score</th>
                  <th>Open hotspots</th>
                  <th>Oldest</th>
                  <th>Inspected</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {places.map(p => (
                  <tr key={p._id}>
                    <td>{p.name}</td>
                    <td><span className="tag tag-dim">{p.type}</span></td>
                    <td>
                      <div className="score">
                        <span className="mono">{p.score}</span>
                        <span className="score-bar"><i style={{ width: p.score + "%" }} /></span>
                      </div>
                    </td>
                    <td className="mono">{p.openHotspots}</td>
                    <td className="mono">{age(p.oldestHours)}</td>
                    <td className="mono small">
                      {p.lastInspection ? new Date(p.lastInspection).toLocaleDateString() : "Never"}
                    </td>
                    <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                      <button className="btn btn-sm" onClick={() => setInspecting(p)}>Inspect</button>{" "}
                      <button className="btn btn-ghost btn-sm" onClick={() => remove(p)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <ActivityPanel places={places} />
        <PlaceForm spots={spots} onAdded={load} />
      </div>
    </>
  );
}