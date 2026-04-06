import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import AdminDashboard from "../pages/admin/_layout.jsx";
import Profile from "../pages/user/profile.jsx"

const AdminRoutes = () => {
  return (
    <Routes>
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="" element={<AdminDashboard />}>
          <Route path="dashboard" element={null} />
          <Route path="water-meter" element={null} />
          <Route path="usage-overview" element={null} />
          <Route path="usage-monthly" element={null} />
          <Route path="rate-management" element={null} />
          <Route path="meter-readings" element={null} />
          <Route path="activities" element={null} />
          <Route path="users" element={null} />
          <Route path="profile" element={null} />
        </Route>
      </Route>
    </Routes>
  );
};

export default AdminRoutes;
