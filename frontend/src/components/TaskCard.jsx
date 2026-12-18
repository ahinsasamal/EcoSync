import { useState } from "react";
import PhotoPicker from "./PhotoPicker";
import MapLink from "./MapLink";

export default function TaskCard({ task, onDone }) {
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);

  const t = task.target;
  const coords = t?.location?.coordinates;
  const lat = coords ? coords[1] : null;
  const lng = coords ? coords[0] : null;
  const isBin = task.type === "Bin";

  const title = isBin ? t?.binId : "Hotspot";
  const detail = isBin
    ? t?.fillLevel + "% / " + t?.status
    : t?.reportCount + " reports / " + t?.priority;

  const finish = async () => {
    if (!image) return;
    setBusy(true);
    await onDone(task._id, image);
    setBusy(false);
  };

  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <span className="mono small muted">{detail}</span>
        </div>
        <span className={isBin ? "tag tag-solid" : "tag"}>{task.type}</span>
      </div>
      <div className="panel-body">
        {lat !== null && (
          <div style={{ marginBottom: 18 }}>
            <MapLink lat={lat} lng={lng} />
          </div>
        )}
        <PhotoPicker file={image} onChange={setImage} label="After-collection photo" />
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 16, flexWrap: "wrap" }}>
          <button className="btn" disabled={busy || !image} onClick={finish}>
            {busy ? "Saving..." : "Mark collected"}
          </button>
          {!image && <span className="small muted">Add a photo to enable this button</span>}
        </div>
      </div>
    </div>
  );
}