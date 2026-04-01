import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ allowedRoles = [] }) => {
  const { user, isInitializing } = useAuth();

if (isInitializing) {
  return <div>Loading...</div>;
}

  console.log("Protected route user: " + user)

  // Temporary: allow dashboard access without login route.
  if (!user) {
    return <Outlet />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;