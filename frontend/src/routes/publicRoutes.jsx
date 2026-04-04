import { Routes, Route } from 'react-router-dom';
import Login from '../pages/SampleLogin';
import LandingPage from '../pages/LandingPage';

const PublicRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
    </Routes>
  );
};

export default PublicRoutes;