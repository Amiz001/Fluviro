import { Routes, Route } from "react-router-dom";
import { Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../pages/user/_layout";
import Profile from '../pages/user/profile'

//Water usage imports
import UsageScreen from "../pages/user/WaterUsage/UsageScreen";
import UsagePatternScreen from "../pages/user/WaterUsage/UsagePatternScreen";
import BillCalculationScreen from "../pages/user/WaterUsage/BillCalculationScreen";
import AllReadingsScreen from "../pages/user/WaterUsage/AllReadingsScreen";

const UserRoutes = () => {
  return (
    <Routes>
      <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
        <Route path="" element={<DashboardLayout />}>
          <Route path="dashboard" element={null} />
          <Route path="leaderboard" element={null} />
          <Route path="usage-overview" element={null} />
          <Route path="activities" element={null} />
          <Route path="quality-analytics" element={null} />
          <Route path="quality-activities" element={null} />
          <Route path="reminders" element={null} />
          <Route path="leaderboard" element={null} />
          <Route path="profile" element={null} />

          {/*Water Usage Screens*/}
          <Route path="usage" element={<UsageScreen />} />
          <Route path="all-readings" element={<AllReadingsScreen />} />
          <Route path="usage-pattern" element={<UsagePatternScreen />} />
          <Route path="bill-calculation" element={<BillCalculationScreen />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default UserRoutes;
