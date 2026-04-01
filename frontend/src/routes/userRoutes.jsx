import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import { Navigate } from "react-router-dom";

import DashboardLayout from "../pages/user/_layout";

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
          <Route path="usage-daily" element={null} />
          <Route path="quality-overview" element={null} />
          <Route path="quality-activities" element={null} />
          <Route path="reminders" element={null} />

          {/*Water Usage Screens*/}
          <Route path="usage" element={<UsageScreen />} />
          <Route path="all-readings" element={<AllReadingsScreen />} />
          <Route path="usage-pattern" element={<UsagePatternScreen />} />
          <Route path="bill-calculation" element={<BillCalculationScreen />} />
        </Route>
      </Route>
      
    </Routes>
  );
};

export default UserRoutes;
