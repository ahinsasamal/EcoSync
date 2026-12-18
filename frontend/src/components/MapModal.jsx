import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const START = [20.2961, 85.8245];

export default function MapModal({ initial, onConfirm, onClose }) {
  const box = useRef(null);
  const map = useRef(null);
  const dot = useRef(null);
  const [pick, setPick] = useState(initial || null);
  const [error, setError] = useState("");

  const mark = (lat, lng) => {
    if (!map.current) return;
    if (dot.current) {
      dot.current.setLatLng([lat, lng]);
    } else {
      dot.current = L.circleMarker([lat, lng], {
        radius: 10, color: "#2c5f2d", weight: 3, fillColor: "#97bc62", fillOpacity: 0.9
      }).addTo(map.current);
    }
  };

  useEffect(() => {
    const start = initial ? [initial.lat, initial.lng] : START;
    const m = L.map(box.current).setView(start, initial ? 17 : 13);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "OpenStreetMap contributors"
    }).addTo(m);
    map.current = m;
    if (initial) mark(initial.lat, initial.lng);
    m.on("click", e => {
      mark(e.latlng.lat, e.latlng.lng);
      setPick({ lat: e.latlng.lat, lng: e.latlng.lng });
      setError("");
    });
    const timer = setTimeout(() => m.invalidateSize(), 150);
    return () => {
      clearTimeout(timer);
      m.remove();
      map.current = null;
      dot.current = null;
    };
  }, []);

  const locate = () => {
    setError("");
    if (!navigator.geolocation) return setError("Location is not supported in this browser");
    navigator.geolocation.getCurrentPosition(
      pos => {
        const lat = pos.coords.latitude, lng = pos.coords.longitude;
        mark(lat, lng);
        setPick({ lat, lng });
        map.current.setView([lat, lng], 17);
      },
      () => setError("Could not get your location. Click the map instead.")
    );
  };

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 3000, display: "flex",
        alignItems: "center", justifyContent: "center", padding: 16,
        background: "rgba(20, 48, 26, 0.55)"
      }}
    >
      <div
        style={{
          background: "#ffffff", borderRadius: 14, width: "min(720px, 100%)",
          padding: 18, boxShadow: "0 12px 40px rgba(0, 0, 0, 0.3)"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
          <div>
            <h3 style={{ margin: 0 }}>Choose a location</h3>
            <span className="small muted">Click the map to place the green dot.</span>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={locate}>
            Use my current location
          </button>
        </div>

        {error && <div className="alert" style={{ marginBottom: 12 }}>{error}</div>}

        <div ref={box} style={{ height: "min(420px, 55vh)", width: "100%", borderRadius: 10, overflow: "hidden" }} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginTop: 14, flexWrap: "wrap" }}>
          <span className="mono small muted">
            {pick ? pick.lat.toFixed(5) + ", " + pick.lng.toFixed(5) : "No spot chosen yet"}
          </span>
          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="button" className="btn" disabled={!pick} onClick={() => onConfirm(pick)}>
              Confirm location
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}