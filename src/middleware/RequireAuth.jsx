import { useUser } from '../contexts/UserProvider';
import { Navigate, useLocation } from 'react-router-dom';

export function RequireAuth({ children }) {
  const { user } = useUser();
  const location = useLocation();

  if (!user.isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}