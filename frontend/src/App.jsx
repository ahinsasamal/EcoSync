import { Routes, Route, Navigate } from "react-router-dom";
import AdminCompleted from "./pages/AdminCompleted";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Citizen from "./pages/Citizen";
import Admin from "./pages/Admin";
import Places from "./pages/Places";
import Awareness from "./pages/Awareness";
import Suggestions from "./pages/Suggestions";
import Drains from "./pages/Drains";
import AdminRequests from "./pages/AdminRequests";
import Bins from "./pages/Bins";
import CitizenRequests from "./pages/CitizenRequests";
import WorkerJobs from "./pages/WorkerJobs";
import Worker from "./pages/Worker";

const getUser = () => JSON.parse(localStorage.getItem("user") || "null");

function Protected({ role, children }) {
  const user = getUser();
  if (!user) return <Navigate to="/login" />;
  if (user.role !== role) return <Navigate to={"/" + user.role} />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/citizen" element={<Protected role="citizen"><Citizen /></Protected>} />
      <Route path="/admin" element={<Protected role="admin"><Admin /></Protected>} />
      <Route path="/admin/places" element={<Protected role="admin"><Places /></Protected>} />
      <Route path="/admin/awareness" element={<Protected role="admin"><Awareness /></Protected>} />
      <Route path="/admin/suggestions" element={<Protected role="admin"><Suggestions /></Protected>} />
      <Route path="/admin/drains" element={<Protected role="admin"><Drains /></Protected>} />
      <Route path="/admin/requests" element={<Protected role="admin"><AdminRequests /></Protected>} />
      <Route path="/admin/bins" element={<Protected role="admin"><Bins /></Protected>} />
      <Route path="/citizen/suggestions" element={<Protected role="citizen"><CitizenRequests key="suggestion" category="suggestion" /></Protected>} />
      <Route path="/citizen/drains" element={<Protected role="citizen"><CitizenRequests key="drain" category="drain" /></Protected>} />
      <Route path="/worker/jobs" element={<Protected role="worker"><WorkerJobs /></Protected>} />
      <Route path="/worker" element={<Protected role="worker"><Worker /></Protected>} />
          <Route path="/citizen/requests" element={<Navigate to="/citizen/suggestions" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="/admin/completed" element={<Protected role="admin"><AdminCompleted /></Protected>} />
    </Routes>
  );
}