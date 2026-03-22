import { Routes, Route } from 'react-router-dom';
import PublicRoutes from './publicRoutes';
import UserRoutes from './userRoutes';
import AdminRoutes from './adminRoutes';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/*" element={<PublicRoutes />} />
      <Route path="/user/*" element={<UserRoutes />} />
      <Route path="/admin/*" element={<AdminRoutes />} />
    </Routes>
  );
};

export default AppRoutes;