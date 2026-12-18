import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export const showPlace = r => {
  if (!r) return "-";
  if (r.place) return r.place.name + " (" + r.place.type + ")";
  if (r.locationName) return r.locationName;
  if (r.lat !== null && r.lat !== undefined) return r.lat.toFixed(4) + ", " + r.lng.toFixed(4);
  return "-";
};

const START = [20.2961, 85.8245];

export default function LocationPicker({ value, onChange }) {
  const box = useRef(null);
  const map = useRef(null);
  const dot = useRef(null);
  const latest = useRef(onChange);
  const current = useRef(value);
  const [error, setError] = useState("");
  latest.current = onChange;
  current.current = value;

  const has = !!value && value.lat !== "" && value.lat !== null && value.lat !== undefined;

  const put = (lat, lng, pan) => {
    if (!map.current) return;
    if (dot.current) dot.current.setLatLng([lat, lng]);
    else {
      dot.current = L.circleMarker([lat, lng], {
        radius: 9, color: "#000000", weight: 3, fillColor: "#000000", fillOpacity: 0.6
      }).addTo(map.current);
    }
    if (pan) map.current.setView([lat, lng], 17);
  };

  useEffect(() => {
    const m = L.map(box.current).setView(START, 13);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "OpenStreetMap contributors"
    }).addTo(m);
    m.on("click", e => {
      put(e.latlng.lat, e.latlng.lng, false);
      latest.current({
        lat: e.latlng.lat,
        lng: e.latlng.lng,
        locationName: (current.current && current.current.locationName) || ""
      });
    });
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
      dot.current = null;
    };
  }, []);

  useEffect(() => {
    if (!map.current) return;
    if (!has) {
      if (dot.current) { dot.current.remove(); dot.current = null; }
    } else {
      put(Number(value.lat), Number(value.lng), false);
    }
  }, [has, value && value.lat, value && value.lng]);

  const locate = () => {
    setError("");
    if (!navigator.geolocation) return setError("Location is not supported in this browser");
    navigator.geolocation.getCurrentPosition(
      pos => {
        const lat = pos.coords.latitude, lng = pos.coords.longitude;
        put(lat, lng, true);
        onChange({ lat, lng, locationName: (value && value.locationName) || "" });
      },
      () => setError("Could not get your location. Allow location access, or click the map instead.")
    );
  };

  const clear = () => onChange({ lat: "", lng: "", locationName: "" });

  return (
    <>
      <label className="label">Location (optional)</label>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={locate}>Use my location</button>
        {has && <button type="button" className="btn btn-ghost btn-sm" onClick={clear}>Clear</button>}
        <span className="mono small muted">
          {has
            ? Number(value.lat).toFixed(5) + ", " + Number(value.lng).toFixed(5)
            : "Not set. Click the map or use your location."}
        </span>
      </div>
      {error && <div className="alert" style={{ marginBottom: 10 }}>{error}</div>}
      <div ref={box} style={{ height: 240, width: "100%", marginBottom: 10 }} />
      <input
        placeholder="Area or landmark"
        value={(value && value.locationName) || ""}
        onChange={e => onChange({
          lat: has ? value.lat : "",
          lng: has ? value.lng : "",
          locationName: e.target.value
        })}
      />
    </>
  );
}