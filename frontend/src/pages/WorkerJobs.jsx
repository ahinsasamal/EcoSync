import { useEffect, useState } from "react";
import api from "../api";
import Topbar from "../components/Topbar";
import PhotoPicker from "../components/PhotoPicker";
import MapLink from "../components/MapLink";
import { showPlace } from "../components/LocationPicker";

const LABEL = { suggestion: "Suggestion", drain: "Drain problem" };

export default function WorkerJobs() {
  const [jobs, setJobs] = useState([]);
  const [notes, setNotes] = useState({});
  const [photos, setPhotos] = useState({});
  const [busyId, setBusyId] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const { data } = await api.get("/issues/assigned");
      setJobs(data);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load jobs");
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, []);

  const finish = async j => {
    setMsg("");
    setError("");
    const photo = photos[j._id];
    if (!photo) {
      setError("Add a photo before marking the job done");
      return;
    }
    const fd = new FormData();
    fd.append("note", notes[j._id] || "");
    fd.append("image", photo);
    setBusyId(j._id);
    try {
      await api.patch("/issues/" + j._id + "/done", fd);
      setMsg("Job marked as done.");
      setPhotos(p => ({ ...p, [j._id]: null }));
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not update the job");
    }
    setBusyId("");
  };

  return (
    <>
      <Topbar title="Worker" />
      <div className="page">
        <div className="page-head">
          <div>
            <h1>Jobs</h1>
            <p className="muted" style={{ margin: 0 }}>
              {jobs.length} open. Suggestions and drain problems sanctioned by the admin.
            </p>
          </div>
        </div>

        {error && <div className="alert" style={{ marginBottom: 24 }}>{error}</div>}
        {msg && <div className="alert" style={{ marginBottom: 24 }}>{msg}</div>}

        {jobs.length === 0 ? (
          <div className="panel"><div className="empty">No jobs assigned right now.</div></div>
        ) : (
          <div style={{ maxWidth: 640 }}>
            {jobs.map(j => (
              <div className="panel" key={j._id}>
                <div className="panel-head">
                  <div>
                    <h3 style={{ margin: 0 }}>{j.title}</h3>
                    <span className="mono small muted" style={{ textTransform: "capitalize" }}>{j.kind}</span>
                  </div>
                  <span className="tag">{LABEL[j.category]}</span>
                </div>
                <div className="panel-body">
                  {j.description && <p>{j.description}</p>}
                  <p className="small muted">Location: {showPlace(j)}</p>
                  {j.lat !== null && j.lat !== undefined && (
                    <div style={{ marginBottom: 18 }}>
                      <MapLink lat={j.lat} lng={j.lng} />
                    </div>
                  )}
                  {j.imageUrl && (
                    <div style={{ marginBottom: 18 }}>
                      <span className="label" style={{ marginTop: 0 }}>Citizen photo</span>
                      <img className="thumb" style={{ width: 160, height: 120 }}
                        src={"http://localhost:5000" + j.imageUrl} alt="" />
                    </div>
                  )}

                  <PhotoPicker
                    file={photos[j._id] || null}
                    onChange={f => setPhotos({ ...photos, [j._id]: f })}
                    label="After-work photo"
                  />

                  <label className="label">Note (optional)</label>
                  <input placeholder="What was done?" value={notes[j._id] || ""}
                    onChange={e => setNotes({ ...notes, [j._id]: e.target.value })} />

                  <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 16, flexWrap: "wrap" }}>
                    <button className="btn" disabled={busyId === j._id || !photos[j._id]} onClick={() => finish(j)}>
                      {busyId === j._id ? "Saving..." : "Mark done"}
                    </button>
                    {!photos[j._id] && <span className="small muted">Add a photo to enable this button</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}