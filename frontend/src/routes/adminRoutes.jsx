import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
{/* 
import AdminDashboard from '../pages/admin/AdminDashboard';
import UserManagement from '../pages/admin/UserManagement';
import AllUsageRecords from '../pages/admin/AllUsageRecords';
import Activity from '../pages/admin/Activity';
import AllReminders from '../pages/admin/AllReminders';
*/}

const AdminRoutes = () => {
  return (
    <Routes>
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
    {/*
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<UserManagement />} />
        <Route path="/admin/water-usage" element={<AllUsageRecords />} />
        <Route path="/admin/activity" element={<Activity />} />
        <Route path="/admin/reminders" element={<AllReminders />} />
    */}
      </Route>
    </Routes>
  );
};

export default AdminRoutes;