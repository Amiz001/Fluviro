import { Routes, Route } from 'react-router-dom';
import Login from '../pages/SampleLogin';
import Reminder from '../pages/user/Reminders';


const PublicRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/reminders" element={<Reminder />} />
    </Routes>
  );
};

export default PublicRoutes;