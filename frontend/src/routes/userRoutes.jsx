import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import { Navigate } from 'react-router-dom'

import DashboardLayout from "../pages/user/_layout";

const UserRoutes = () => {
  return (
    <Routes>
      <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
        <Route path="" element={<DashboardLayout />}>
          <Route path="dashboard" element={null} />
          <Route path="leaderboard" element={null} />
          <Route path="usage-overview" element={null} />
          <Route path="usage-daily" element={null} />
          <Route path="quality-analytics" element={null} />
          <Route path="quality-activities" element={null} />
          <Route path="reminders" element={null} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default UserRoutes;

/*
      <Route element={<ProtectedRoute allowedRoles={['user']} />}>
        <Route path="dashboard" element={<DashboardLayout initial={"dashboard"} />} />
        <Route path="usage" element={<DashboardLayout initial={"usage"} />} />
        <Route path="activities" element={<DashboardLayout initial={"activities"} />} />
        <Route path="reminders" element={<DashboardLayout initial={"reminders"} />} />
        <Route path="reports" element={<DashboardLayout initial={"reports"} />} />
      </Route>*/
