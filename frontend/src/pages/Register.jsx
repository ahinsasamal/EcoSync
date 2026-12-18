import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";
import AuthSide from "../components/AuthSide";
import ThemeToggle from "../components/ThemeToggle";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/auth/register", form);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Cannot reach the server");
    }
    setBusy(false);
  };

  return (
    <div className="auth">
      <AuthSide />
      <main className="auth-main">
        <div className="auth-theme"><ThemeToggle /></div>
        <form className="auth-form" onSubmit={submit}>
          <h1>Create account</h1>
          <p className="muted">Report waste problems in your area.</p>
          {error && <div className="alert">{error}</div>}

          <label className="label">Name</label>
          <input autoComplete="name" required
            value={form.name} onChange={set("name")} />

          <label className="label">Email</label>
          <input type="email" autoComplete="email" required
            value={form.email} onChange={set("email")} />

          <label className="label">Password</label>
          <input type="password" autoComplete="new-password" required minLength={6}
            value={form.password} onChange={set("password")} />

          <button className="btn btn-block" type="submit" disabled={busy}>
            {busy ? "Creating..." : "Create account"}
          </button>
          <p className="muted small" style={{ marginTop: 18 }}>
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </main>
    </div>
  );
}