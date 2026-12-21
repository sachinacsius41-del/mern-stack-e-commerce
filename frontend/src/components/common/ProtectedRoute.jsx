
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Loader from './Loader';

export default function ProtectedRoute({ allowedRoles = [] }) {
  const location = useLocation();

  const {
    initialized,
    loading,
    isAuthenticated,
    user,
  } = useSelector((state) => state.auth);

  const isAdminRoute = location.pathname.startsWith('/admin');

  if (!initialized || loading) {
    return (
      <Loader
        fullScreen
        label="Checking authentication..."
      />
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to={isAdminRoute ? '/admin/login' : '/login'}
        replace
        state={{ from: location }}
      />
    );
  }

  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user.role)
  ) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin/dashboard' : '/'}
        replace
      />
    );
  }

  return <Outlet />;
}
