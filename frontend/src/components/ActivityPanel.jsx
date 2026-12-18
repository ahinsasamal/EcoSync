import { useEffect, useState } from "react";
import api from "../api";

export default function ActivityPanel({ places }) {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ placeId: "", title: "", date: "" });
  const [error, setError] = useState("");

  const load = async () => {
    const { data } = await api.get("/activities");
    setList(data);
  };

  useEffect(() => { load(); }, []);

  const add = async e => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/activities", { ...form, placeId: form.placeId || places[0]?._id });
      setForm({ placeId: "", title: "", date: "" });
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add the activity");
    }
  };

  const finish = async id => {
    await api.patch("/activities/" + id + "/done");
    load();
  };

  return (
    <div className="panel">
      <div className="panel-head">
        <h3 style={{ margin: 0 }}>Cleaning activities</h3>
        <span className="mono small muted">
          {list.filter(a => a.status === "Planned").length} planned
        </span>
      </div>

      {places.length === 0 ? (
        <div className="empty">Add a place first to plan activities for it.</div>
      ) : (
        <form className="panel-body" onSubmit={add}>
          <div className="form-row">
            <div>
              <label className="label" style={{ marginTop: 0 }}>Place</label>
              <select
                value={form.placeId || places[0]._id}
                onChange={e => setForm({ ...form, placeId: e.target.value })}
              >
                {places.map(p => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" style={{ marginTop: 0 }}>Activity</label>
              <input
                required
                placeholder="Weekly sweep"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="label" style={{ marginTop: 0 }}>Date</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
              />
            </div>
          </div>
          {error && <div className="alert">{error}</div>}
          <button className="btn" style={{ marginTop: 16 }}>Plan activity</button>
        </form>
      )}

      {list.length > 0 && (
        <table className="table">
          <thead>
            <tr><th>Date</th><th>Place</th><th>Activity</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {list.map(a => (
              <tr key={a._id}>
                <td className="mono small">
                  {a.date ? new Date(a.date).toLocaleDateString() : "-"}
                </td>
                <td>{a.place?.name || "-"}</td>
                <td>{a.title}</td>
                <td>
                  <span className={a.status === "Done" ? "tag tag-solid" : "tag tag-dim"}>
                    {a.status}
                  </span>
                </td>
                <td style={{ textAlign: "right" }}>
                  {a.status === "Planned" && (
                    <button className="btn btn-ghost btn-sm" onClick={() => finish(a._id)}>
                      Mark done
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