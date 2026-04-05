import { Routes, Route } from 'react-router-dom';
import Login from '../pages/SampleLogin';
import LandingPage from '../pages/LandingPage';
import Unauthorized from '../pages/Unauthorized'

const PublicRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
    </Routes>
  );
};

export default PublicRoutes;