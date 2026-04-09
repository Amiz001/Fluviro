import { Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import LandingPage from '../pages/LandingPage';
import Unauthorized from '../pages/Unauthorized'
import Register from '../pages/Register'
import ForgetPassword from '../pages/forgetPassword'
import VerifyEmail from '../pages/verify-email'
import ResetPassword from '../pages/resetPassword'

const PublicRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route path="/unauthorized" element={<Unauthorized />} />
    </Routes>
  );
};

export default PublicRoutes;