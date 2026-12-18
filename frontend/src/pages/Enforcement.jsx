import { useEffect, useState } from "react";
import api from "../api";
import Topbar from "../components/Topbar";
import LocationPicker, { showPlace } from "../components/LocationPicker";

const KINDS = ["poster", "banner", "warning sign"];

export default function Enforcement() {
  const [data, setData] = useState(null);
  const [places, setPlaces] = useState([]);
  const [fine, setFine] = useState({ place: "", offender: "", offenderPhone: "", offenderAddress: "", vehicleNo: "", reason: "", amount: "", lat: "", lng: "", locationName: "" });
  const [sign, setSign] = useState({ place: "", kind: "warning sign", message: "", lat: "", lng: "", locationName: "" });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [e, p] = await Promise.all([api.get("/enforcement"), api.get("/places")]);
      setData(e.data);
      setPlaces(p.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load data");
    }
  };

  useEffect(() => { load(); }, []);

  const run = async (fn, okMsg) => {
    setMsg("");
    setError("");
    try {
      await fn(); window.scrollTo({ top: 0, behavior: "smooth" });
      setMsg(okMsg);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong"); window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const addFine = e => {
    e.preventDefault();
    run(async () => {
      await api.post("/enforcement/fines", fine);
      setFine({ place: "", offender: "", offenderPhone: "", offenderAddress: "", vehicleNo: "", reason: "", amount: "", lat: "", lng: "", locationName: "" });
    }, "Fine issued.");
  };

  const addSign = e => {
    e.preventDefault();
    run(async () => {
      await api.post("/enforcement/signs", sign);
      setSign({ place: "", kind: "warning sign", message: "", lat: "", lng: "", locationName: "" });
    }, "Sign recorded.");
  };

  const pay = id => run(() => api.patch("/enforcement/fines/" + id + "/pay"), "Fine marked as paid.");
  const removeSign = id => run(() => api.delete("/enforcement/signs/" + id), "Sign removed.");

  const t = data?.totals || {};
  const placeName = r => showPlace(r);

  const PlaceSelect = ({ value, onChange }) => (
    <select value={value} onChange={onChange}>
      <option value="">No specific place</option>
      {places.map(p => (
        <option key={p._id} value={p._id}>{p.name} ({p.type})</option>
      ))}
    </select>
  );

  return (
    <>
      <Topbar title="Admin" />
      <div className="page">
        <div className="page-head">
          <div>
            <h1>Fines and signs</h1>
            <p className="muted" style={{ margin: 0 }}>
              Penalties for littering and the posters, banners and warning signs that support them.
            </p>
          </div>
        </div>

        {error && <div className="alert" style={{ marginBottom: 24 }}>{error}</div>}
        {msg && <div className="alert" style={{ marginBottom: 24 }}>{msg}</div>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 24 }}>
          {[
            ["Fines issued", t.count || 0],
            ["Total amount", "Rs " + (t.issued || 0)],
            ["Collected", "Rs " + (t.collected || 0)],
            ["Outstanding", "Rs " + (t.outstanding || 0)]
          ].map(([label, value]) => (
            <div className="panel" key={label} style={{ margin: 0 }}>
              <div className="panel-body">
                <span className="label" style={{ marginTop: 0 }}>{label}</span>
                <h2 style={{ margin: "6px 0 0" }}>{value}</h2>
              </div>
            </div>
          ))}
        </div>

        <div className="panel">
          <div className="panel-head"><h3 style={{ margin: 0 }}>Fines</h3></div>
          {!data || data.fines.length === 0 ? (
            <div className="empty">No fines issued yet.</div>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Date</th><th>Location</th><th>Offender</th><th>Reason</th><th>Amount</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {data.fines.map(f => (
                  <tr key={f._id}>
                    <td className="mono small">{new Date(f.issuedAt).toLocaleDateString()}</td>
                    <td>{placeName(f)}</td>
                    <td>{f.offender || "-"}{(f.offenderPhone || f.vehicleNo || f.offenderAddress) && <div className="small muted">{[f.offenderPhone, f.vehicleNo, f.offenderAddress].filter(Boolean).join(" | ")}</div>}</td>
                    <td>{f.reason}</td>
                    <td className="mono small">Rs {f.amount}</td>
                    <td><span className={f.status === "Paid" ? "tag tag-solid" : "tag"}>{f.status}</span></td>
                    <td style={{ textAlign: "right" }}>
                      {f.status === "Unpaid" && (
                        <button className="btn btn-sm" onClick={() => pay(f._id)}>Mark paid</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <form className="panel" onSubmit={addFine}>
          <div className="panel-head"><h3 style={{ margin: 0 }}>Issue a fine</h3></div>
          <div className="panel-body">
            <LocationPicker value={fine} onChange={v => setFine({ ...fine, ...v })} />
            <label className="label">Offender name</label>
            <input value={fine.offender} placeholder="Full name"
              onChange={e => setFine({ ...fine, offender: e.target.value })} />
            <label className="label">Phone number (optional)</label>
            <input value={fine.offenderPhone} placeholder="10-digit mobile number"
              onChange={e => setFine({ ...fine, offenderPhone: e.target.value })} />
            <label className="label">Address (optional)</label>
            <input value={fine.offenderAddress} placeholder="House or street address"
              onChange={e => setFine({ ...fine, offenderAddress: e.target.value })} />
            <label className="label">Vehicle number (optional)</label>
            <input value={fine.vehicleNo} placeholder="Vehicle registration number"
              onChange={e => setFine({ ...fine, vehicleNo: e.target.value })} />
            <label className="label">Reason</label>
            <input value={fine.reason} placeholder="Littering in public park"
              onChange={e => setFine({ ...fine, reason: e.target.value })} />
            <label className="label">Amount (Rs)</label>
            <input type="number" min="1" value={fine.amount}
              onChange={e => setFine({ ...fine, amount: e.target.value })} />
            <button className="btn" style={{ marginTop: 14 }} type="submit">Issue fine</button>
          </div>
        </form>

        <div className="panel">
          <div className="panel-head"><h3 style={{ margin: 0 }}>Posters, banners and warning signs</h3></div>
          {!data || data.signs.length === 0 ? (
            <div className="empty">No signs recorded yet.</div>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Date</th><th>Type</th><th>Location</th><th>Message</th><th></th></tr>
              </thead>
              <tbody>
                {data.signs.map(s => (
                  <tr key={s._id}>
                    <td className="mono small">{new Date(s.installedAt).toLocaleDateString()}</td>
                    <td><span className="tag">{s.kind}</span></td>
                    <td>{placeName(s)}</td>
                    <td>{s.message}</td>
                    <td style={{ textAlign: "right" }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => removeSign(s._id)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <form className="panel" onSubmit={addSign}>
          <div className="panel-head"><h3 style={{ margin: 0 }}>Record a sign</h3></div>
          <div className="panel-body">
            <LocationPicker value={sign} onChange={v => setSign({ ...sign, ...v })} />
            <label className="label">Type</label>
            <select value={sign.kind} onChange={e => setSign({ ...sign, kind: e.target.value })}>
              {KINDS.map(k => <option key={k} value={k}>{k}</option>)}
            </select>
            <label className="label">Message</label>
            <input value={sign.message} placeholder="Littering fine Rs 500"
              onChange={e => setSign({ ...sign, message: e.target.value })} />
            <button className="btn" style={{ marginTop: 14 }} type="submit">Record sign</button>
          </div>
        </form>
      </div>
    </>
  );
}