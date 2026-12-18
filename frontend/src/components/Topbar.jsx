import { NavLink, useNavigate } from "react-router-dom";

const adminLinks = [
  { to: "/admin", label: "Operations", end: true },
  { to: "/admin/places", label: "Places" },
  { to: "/admin/awareness", label: "Awareness" },
  { to: "/admin/requests", label: "Requests" },
  { to: "/admin/bins", label: "Bins" }, { to: "/admin/completed", label: "Completed" }
];

export default function Topbar({ title }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const workerLinks = [{ to: "/worker", label: "My stops", end: true }, { to: "/worker/jobs", label: "Jobs" }];
  const citizenLinks = [{ to: "/citizen", label: "Report garbage", end: true }, { to: "/citizen/suggestions", label: "Suggestions" }, { to: "/citizen/drains", label: "Drains" }];
  const links = user?.role === "admin" ? adminLinks : user?.role === "worker" ? workerLinks : user?.role === "citizen" ? citizenLinks : [];

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <header className="header">
      <div className="header-in">
        <div className="brand">
          <img className="logo-mark" src="/logo-mark.png" alt="" />
          EcoSync
          <span className="role">{title}</span>
        </div>
        <div className="header-right">
          <span className="user">{user?.name}</span>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Sign out</button>
        </div>
      </div>
      {links.length > 0 && (
        <nav className="nav-in">
          {links.map(l => (
            <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}