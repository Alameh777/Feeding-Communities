import { Navigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';

export default function ProtectedRoute({ children, roles = [] }) {
  const { user } = useAuthStore();

  if (!user) return <Navigate to="/login" replace />;
  if (roles.length > 0 && !roles.includes(user.role)) {
    const redirect = { admin: '/admin', restaurant: '/restaurant', ngo: '/ngo', user: '/dashboard' }[user.role] || '/';
    return <Navigate to={redirect} replace />;
  }

  return children;
}
