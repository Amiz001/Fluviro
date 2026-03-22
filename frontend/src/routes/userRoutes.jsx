import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

import DashboardLayout from '../pages/user/_layout';
 
const UserRoutes = () => {
  return (
    <Routes>
      <Route element={<ProtectedRoute allowedRoles={['user']} />}>
        <Route path="dashboard" element={<DashboardLayout initial={"dashboard"} />} />
        <Route path="usage" element={<DashboardLayout initial={"usage"} />} />
        <Route path="activities" element={<DashboardLayout initial={"activities"} />} />
        <Route path="reminders" element={<DashboardLayout initial={"reminders"} />} />
        <Route path="reports" element={<DashboardLayout initial={"reports"} />} />
      </Route>
    </Routes>
  );
};

export default UserRoutes;