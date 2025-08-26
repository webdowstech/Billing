import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../../auth/useAuth';
import '../../assets/styles/loading.css';

const PublicOnlyRoute = () => {
  const { auth, isAuthLoading } = useAuth();
  const location = useLocation();

  // Still loading auth state
  if (isAuthLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Checking authentication...</p>
      </div>
    );
  }

  // ✅ If logged in → redirect based on role
  if (auth?.accessToken && auth?.user) {
    const role = auth.user.role?.name?.toLowerCase();
    return (
      <Navigate
        to={role === 'admin' ? '/admin/dashboard' : '/dashboard'}
        state={{ from: location }}
        replace
      />
    );
  }

  // If not logged in → allow public page
  return <Outlet />;
};

export default PublicOnlyRoute;
