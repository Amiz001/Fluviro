import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";

import DashboardLayout from "../pages/user/_layout";

import UsageScreen from "../pages/user/WaterUsage/UsageScreen";

const UserRoutes = () => {
  return (
    <Routes>
      <Route
        path="dashboard"
        element={<DashboardLayout initial={"dashboard"} />}
      />
      <Route
        path="activities"
        element={<DashboardLayout initial={"activities"} />}
      />
      <Route
        path="reminders"
        element={<DashboardLayout initial={"reminders"} />}
      />
      <Route path="reports" element={<DashboardLayout initial={"reports"} />} />

      {/*Water Usage Screens*/}
      <Route path="usage" element={<UsageScreen />} />
    </Routes>
  );
};

export default UserRoutes;
