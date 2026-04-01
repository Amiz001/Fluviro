import { Routes, Route, Navigate } from 'react-router-dom';
import Reminder from '../pages/user/Reminders';

const PublicRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/user/dashboard" replace />} />
      <Route path="/reminders" element={<Reminder />} />
    </Routes>
  );
};

export default PublicRoutes;