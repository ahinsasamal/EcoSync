import { MapContainer, TileLayer, CircleMarker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const ink = "#0a0a0a";

function Clicker({ onPick }) {
  useMapEvents({ click: e => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

export default function PickMap({ value, spots, onPick }) {
  return (
    <div className="map-wrap" style={{ marginBottom: 0 }}>
      <MapContainer
        center={value ? [value.lat, value.lng] : [20.2961, 85.8245]}
        zoom={14}
        style={{ height: 280 }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="OpenStreetMap contributors"
        />
        <Clicker onPick={onPick} />
        {spots.map(h => (
          <CircleMarker
            key={h._id}
            center={[h.location.coordinates[1], h.location.coordinates[0]]}
            radius={6}
            pathOptions={{ color: ink, weight: 2, dashArray: "3 3", fillOpacity: 0.1 }}
          />
        ))}
        {value && (
          <CircleMarker
            center={[value.lat, value.lng]}
            radius={10}
            pathOptions={{ color: ink, weight: 3, fillColor: ink, fillOpacity: 0.9 }}
          />
        )}
      </MapContainer>
      <div className="legend">
        Click the map to set the location. Dashed circles are current hotspots.
      </div>
    </div>
  );
}