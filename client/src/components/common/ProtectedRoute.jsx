import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import useAuth from '../../auth/useAuth';
import PermissionContext from '../../auth/PermissionContext'; // <-- must match actual filename
import '../../assets/styles/loading.css';

const ProtectedRoute = ({ requiredRoles = [], requiredPermissions = [] }) => {
  const { auth, isAuthLoading } = useAuth();
  const location = useLocation();
  const { permissions } = useContext(PermissionContext);

  if (isAuthLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Checking authentication...</p>
      </div>
    );
  }

  if (!auth?.accessToken || !auth?.user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const role = auth.user.role?.name?.toLowerCase() || '';

  if (requiredRoles.length && !requiredRoles.includes(role)) {
    return <Navigate to="/access-denied" replace />;
  }

  if (
    requiredPermissions.length &&
    !requiredPermissions.some((p) => permissions.includes(p))
  ) {
    return <Navigate to="/access-denied" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
