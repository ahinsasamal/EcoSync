import { useState } from "react";
import { MapContainer, TileLayer, CircleMarker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const ink = "#0a0a0a";
const START = [20.2961, 85.8245];
const fmt = p => Number(p.lat).toFixed(5) + ", " + Number(p.lng).toFixed(5);

export function showPlace(r) {
  const has = r.lat !== null && r.lat !== undefined && r.lng !== null && r.lng !== undefined;
  const coords = has ? Number(r.lat).toFixed(4) + ", " + Number(r.lng).toFixed(4) : "";
  if (r.locationName && coords) return r.locationName + " (" + coords + ")";
  return r.locationName || coords || "-";
}

function Clicker({ onPick }) {
  useMapEvents({ click: e => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

export default function LocationField({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [temp, setTemp] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const has = value.lat !== "" && value.lat !== null && value.lat !== undefined;

  const useCurrent = () => {
    setNote("");
    if (!navigator.geolocation) {
      setNote("Location is not supported in this browser. Use Choose a location instead.");
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        onChange({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setBusy(false);
      },
      () => {
        setNote("Could not get your location. Allow location access in the browser, or use Choose a location.");
        setBusy(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const openMap = () => {
    setTemp(has ? { lat: Number(value.lat), lng: Number(value.lng) } : null);
    setOpen(true);
  };

  const confirm = () => {
    if (temp) onChange({ lat: temp.lat, lng: temp.lng });
    setNote("");
    setOpen(false);
  };

  return (
    <>
      <label className="label">Location</label>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={useCurrent} disabled={busy}>
          {busy ? "Getting location..." : "Use my current location"}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={openMap}>
          Choose a location
        </button>
        {has && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange({ lat: "", lng: "" })}>
            Clear
          </button>
        )}
      </div>
      <p className="mono small muted" style={{ margin: "10px 0 0" }}>
        {has ? fmt(value) : "Not set"}
      </p>
      {note && <div className="alert">{note}</div>}

      <label className="label">Area or landmark (optional)</label>
      <input
        value={value.locationName || ""}
        placeholder="Enter the area or a nearby landmark"
        onChange={e => onChange({ locationName: e.target.value })}
      />

      {open && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 3000,
          display: "flex", alignItems: "center", justifyContent: "center", padding: 16
        }}>
          <div style={{
            background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 6,
            width: "100%", maxWidth: 720, maxHeight: "92vh", overflow: "auto"
          }}>
            <div className="panel-head">
              <h3 style={{ margin: 0 }}>Choose a location</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
                Close
              </button>
            </div>
            <div className="panel-body">
              <p className="muted small" style={{ marginTop: 0 }}>
                Click the map to place the pin. Zoom in for a precise spot.
              </p>
              <div className="map-wrap" style={{ marginBottom: 12 }}>
                <MapContainer
                  center={temp ? [temp.lat, temp.lng] : START}
                  zoom={temp ? 16 : 14}
                  style={{ height: 360 }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution="OpenStreetMap contributors"
                  />
                  <Clicker onPick={setTemp} />
                  {temp && (
                    <CircleMarker
                      center={[temp.lat, temp.lng]}
                      radius={10}
                      pathOptions={{ color: ink, weight: 3, fillColor: ink, fillOpacity: 0.9 }}
                    />
                  )}
                </MapContainer>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <span className="mono small muted">{temp ? fmt(temp) : "Nothing selected yet"}</span>
                <div style={{ display: "flex", gap: 10 }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
                    Cancel
                  </button>
                  <button type="button" className="btn" disabled={!temp} onClick={confirm}>
                    Use this location
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}