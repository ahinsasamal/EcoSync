import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";
import AuthSide from "../components/AuthSide";
import ThemeToggle from "../components/ThemeToggle";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post("/auth/login", form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/" + data.user.role);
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
          <h1>Sign in</h1>
          <p className="muted">Access the EcoSync console.</p>
          {error && <div className="alert">{error}</div>}

          <label className="label">Email</label>
          <input type="email" autoComplete="email" required
            value={form.email} onChange={set("email")} />

          <label className="label">Password</label>
          <input type="password" autoComplete="current-password" required
            value={form.password} onChange={set("password")} />

          <button className="btn btn-block" type="submit" disabled={busy}>
            {busy ? "Signing in..." : "Sign in"}
          </button>
          <p className="muted small" style={{ marginTop: 18 }}>
            No account? <Link to="/register">Create one</Link>
          </p>
        </form>
      </main>
    </div>
  );
}