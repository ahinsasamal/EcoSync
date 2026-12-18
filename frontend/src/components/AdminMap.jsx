import { useEffect, useMemo, useState } from "react";
import {
  MapContainer, TileLayer, CircleMarker, Popup, Polyline, Tooltip, useMap
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

const ink = "#14532d";
const binColor = "#2a9d8f";
const spotColor = "#2c5f2d";
const toPos = c => [c[1], c[0]];
const spotFill = p => (p === "High" ? 0.9 : p === "Medium" ? 0.5 : 0.08);

const km = (a, b) => {
  const R = 6371;
  const rad = x => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

// Highest priority first, then the best mix of priority and nearness
function orderStops(list) {
  const left = [...list];
  const out = [];
  let cur = null;
  while (left.length) {
    let best = 0;
    let bestVal = -Infinity;
    left.forEach((s, i) => {
      const val = (s.score || 0) - (cur ? km(cur, s) * 5 : 0);
      if (val > bestVal) { bestVal = val; best = i; }
    });
    const next = left.splice(best, 1)[0];
    out.push(next);
    cur = next;
  }
  return out;
}

function FitTo({ points, token }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 1) map.setView(points[0], 16);
    else if (points.length > 1) map.fitBounds(points, { padding: [40, 40], maxZoom: 16 });
  }, [token]);
  return null;
}

const Dot = ({ c, size, dashed, solid }) => (
  <span
    style={{
      display: "inline-block", width: size, height: size, borderRadius: "50%",
      border: "2px " + (dashed ? "dashed " : "solid ") + c,
      background: solid ? c : "transparent", verticalAlign: "middle", marginRight: 6
    }}
  />
);

export default function AdminMap({ bins, hotspots, stops }) {
  const [mode, setMode] = useState("all");
  const [road, setRoad] = useState({ coords: [], km: 0, state: "idle" });

  const ordered = useMemo(() => {
    const valid = stops.filter(s => s.lat !== undefined && s.lng !== undefined);
    return mode === "reports"
      ? orderStops(valid.filter(s => s.type === "Hotspot"))
      : valid;
  }, [stops, mode]);

  const key = mode + ":" + ordered.map(s => s.id).join(",");

  useEffect(() => {
    if (ordered.length < 2) {
      setRoad({ coords: [], km: 0, state: "idle" });
      return undefined;
    }
    let cancelled = false;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    const pts = ordered.map(s => s.lng + "," + s.lat).join(";");
    setRoad({ coords: [], km: 0, state: "loading" });

    fetch(
      "https://router.project-osrm.org/route/v1/driving/" + pts +
        "?overview=full&geometries=geojson",
      { signal: ctrl.signal }
    )
      .then(r => r.json())
      .then(d => {
        if (cancelled) return;
        if (d.code === "Ok" && d.routes && d.routes[0]) {
          setRoad({
            coords: d.routes[0].geometry.coordinates.map(c => [c[1], c[0]]),
            km: d.routes[0].distance / 1000,
            state: "ok"
          });
        } else {
          setRoad({ coords: [], km: 0, state: "fallback" });
        }
      })
      .catch(() => {
        if (!cancelled) setRoad({ coords: [], km: 0, state: "fallback" });
      })
      .finally(() => clearTimeout(timer));

    return () => {
      cancelled = true;
      ctrl.abort();
      clearTimeout(timer);
    };
  }, [key]);

  let straight = 0;
  for (let i = 1; i < ordered.length; i++) straight += km(ordered[i - 1], ordered[i]);

  const points = ordered.map(s => [s.lat, s.lng]);
  const line = road.state === "ok" ? road.coords : points;

  let summary = "No reported places need collection";
  if (ordered.length === 1) summary = "1 stop";
  if (ordered.length > 1) {
    if (road.state === "loading") summary = ordered.length + " stops / finding the road route...";
    else if (road.state === "ok") summary = ordered.length + " stops / " + road.km.toFixed(1) + " km by road";
    else summary = ordered.length + " stops / " + straight.toFixed(1) + " km straight line (road route unavailable)";
  }

  const bar = {
    display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap",
    padding: "12px 16px", borderBottom: "1px solid var(--border)", background: "var(--surface)"
  };

  return (
    <div className="map-wrap">
      <div style={bar}>
        <button
          className={mode === "reports" ? "btn btn-sm" : "btn btn-ghost btn-sm"}
          onClick={() => setMode("reports")}
        >
          Citizen reports
        </button>
        <button
          className={mode === "all" ? "btn btn-sm" : "btn btn-ghost btn-sm"}
          onClick={() => setMode("all")}
        >
          Bins and reports
        </button>
        <span className="mono small muted">{summary}</span>
      </div>

      <MapContainer center={[20.2961, 85.8245]} zoom={13} style={{ height: 440 }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="OpenStreetMap contributors"
        />
        <FitTo points={points} token={key} />

        {bins
          .filter(b => b.location?.coordinates?.length === 2)
          .map(b => (
            <CircleMarker
              key={b._id}
              center={toPos(b.location.coordinates)}
              radius={11}
              pathOptions={{
                color: binColor,
                weight: 3,
                fillColor: binColor,
                fillOpacity: b.fillLevel >= 81 ? 0.9 : 0.1
              }}
            >
              <Popup>
                <b>{b.binId}</b>
                <br />
                {b.fillLevel}% - {b.status}
              </Popup>
            </CircleMarker>
          ))}

        {hotspots
          .filter(h => h.status !== "Resolved")
          .map(h => (
            <CircleMarker
              key={h._id}
              center={toPos(h.location.coordinates)}
              radius={6}
              pathOptions={{
                color: spotColor,
                weight: 2,
                dashArray: "3 3",
                fillColor: spotColor,
                fillOpacity: spotFill(h.priority)
              }}
            >
              <Popup>
                <b>Hotspot</b>
                <br />
                {h.reportCount} reports - {h.priority}
              </Popup>
            </CircleMarker>
          ))}

        {line.length > 1 && (
          <Polyline
            positions={line}
            pathOptions={
              road.state === "ok"
                ? { color: ink, weight: 4, opacity: 0.85 }
                : { color: ink, weight: 2, dashArray: "6 6" }
            }
          />
        )}

        {ordered.map((s, i) => (
          <CircleMarker
            key={s.id + "-" + (i + 1)}
            center={[s.lat, s.lng]}
            radius={13}
            pathOptions={{ color: ink, weight: 2, fillColor: ink, fillOpacity: 1 }}
          >
            <Tooltip permanent direction="center" className="stop-num">
              {i + 1}
            </Tooltip>
            <Popup>
              <b>Stop {i + 1}: {s.name}</b>
              <br />
              {s.detail}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      <div className="legend" style={{ display: "flex", gap: 18, flexWrap: "wrap", alignItems: "center" }}>
        <span><Dot c={ink} size={16} solid /> Numbered stop (visiting order)</span>
        <span><Dot c={binColor} size={16} solid /> Bin, 81% full or more</span>
        <span><Dot c={binColor} size={16} /> Bin, not full yet</span>
        <span><Dot c={spotColor} size={10} dashed solid /> Citizen report (darker = more reports)</span>
        <span>Line: road route (dashed if unavailable)</span>
        </div>
    </div>
  );
}