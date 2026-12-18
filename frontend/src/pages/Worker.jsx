import { useEffect, useState } from "react";
import api from "../api";
import Topbar from "../components/Topbar";
import TaskCard from "../components/TaskCard";

export default function Worker() {
  const [tasks, setTasks] = useState([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const { data } = await api.get("/tasks/my");
      setTasks(data);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load tasks");
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, []);

  const done = async (id, image) => {
    setMsg("");
    setError("");
    try {
      const fd = new FormData();
      if (image) fd.append("image", image);
      await api.patch("/tasks/" + id + "/complete", fd);
      setMsg("Stop marked as collected.");
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not update the task");
    }
  };

  return (
    <>
      <Topbar title="Worker" />
      <div className="page">
        <div className="page-head">
          <div>
            <h1>Assigned stops</h1>
            <p className="muted" style={{ margin: 0 }}>
              {tasks.length} open. Mark each stop once it has been collected.
            </p>
          </div>
        </div>

        {error && <div className="alert" style={{ marginBottom: 24 }}>{error}</div>}
        {msg && <div className="alert" style={{ marginBottom: 24 }}>{msg}</div>}

        {tasks.length === 0 ? (
          <div className="panel"><div className="empty">No stops assigned right now.</div></div>
        ) : (
          <div style={{ maxWidth: 640 }}>
            {tasks.map(t => (
              <TaskCard key={t._id} task={t} onDone={done} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}