import { Routes, Route } from 'react-router-dom';
import Login from '../pages/SampleLogin';


const PublicRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
    </Routes>
  );
};

export default PublicRoutes;