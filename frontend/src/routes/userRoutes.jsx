import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";

import DashboardLayout from "../pages/user/_layout";

import UsageScreen from "../pages/user/WaterUsage/UsageScreen";
import UsagePatternScreen from "../pages/user/WaterUsage/UsagePatternScreen";
import BillCalculationScreen from "../pages/user/WaterUsage/BillCalculationScreen";
import AllReadingsScreen from "../pages/user/WaterUsage/AllReadingsScreen";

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
      <Route path="all-readings" element={<AllReadingsScreen />} />
      <Route path="usage-pattern" element={<UsagePatternScreen />} />
      <Route path="bill-calculation" element={<BillCalculationScreen />} />
      
    </Routes>
  );
};

export default UserRoutes;
