export default function ReportList({ list }) {
  return (
    <div className="panel">
      <div className="panel-head">
        <h3 style={{ margin: 0 }}>My reports</h3>
        <span className="mono small muted">{list.length} total</span>
      </div>
      {list.length === 0 ? (
        <div className="empty">You have not reported anything yet.</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Photo</th>
              <th>Category</th>
              <th>Description</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {list.map(c => (
              <tr key={c._id}>
                <td>
                  {c.imageUrl ? (
                    <img
                      className="thumb"
                      src={"http://localhost:5000" + c.imageUrl}
                      alt=""
                    />
                  ) : (
                    <span className="muted">-</span>
                  )}
                </td>
                <td>{c.category}</td>
                <td>{c.description || "-"}</td>
                <td>
                  <span className={c.status === "Resolved" ? "tag tag-solid" : "tag tag-dim"}>
                    {c.status}
                  </span>
                </td>
                <td className="mono small">
                  {new Date(c.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}