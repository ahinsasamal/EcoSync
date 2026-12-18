import { useState } from "react";

const ageClass = lvl =>
  lvl === "Overdue" ? "tag tag-solid" : lvl === "Aging" ? "tag" : "tag tag-dim";

export default function RoutePanel({ route, workers, assignedIds, onAssign }) {
  const [worker, setWorker] = useState("");
  const chosen = worker || workers[0]?._id || "";

  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h3 style={{ margin: 0 }}>Collection route</h3>
          <span className="mono small muted">
            {route.stops.length} stops / {route.totalKm} km
          </span>
        </div>
        {workers.length === 0 ? (
          <span className="small muted">No workers available</span>
        ) : (
          <select
            style={{ width: "auto", minWidth: 240, margin: 0 }}
            value={chosen}
            onChange={e => setWorker(e.target.value)}
          >
            {workers.map(w => (
              <option key={w._id} value={w._id}>
                {w.name} ({w.email})
              </option>
            ))}
          </select>
        )}
      </div>

      {route.stops.length === 0 ? (
        <div className="empty">Nothing needs collection right now.</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Type</th>
              <th>Location</th>
              <th>Status</th>
              <th>Age</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {route.stops.map(s => (
              <tr key={s.id}>
                <td className="mono">{String(s.order).padStart(2, "0")}</td>
                <td>
                  <span className={s.type === "Bin" ? "tag tag-solid" : "tag"}>
                    {s.type}
                  </span>
                </td>
                <td>{s.name}</td>
                <td className="mono small">{s.detail}</td>
                <td>
                  {s.ageLevel ? (
                    <span className={ageClass(s.ageLevel)}>
                      {s.ageLevel} / {s.ageText}
                    </span>
                  ) : (
                    <span className="muted">-</span>
                  )}
                </td>
                <td style={{ textAlign: "right" }}>
                  {assignedIds.includes(s.id) ? (
                    <span className="tag tag-dim">Assigned</span>
                  ) : (
                    <button
                      className="btn btn-sm"
                      disabled={!chosen}
                      onClick={() => onAssign(s, chosen)}
                    >
                      Assign
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}