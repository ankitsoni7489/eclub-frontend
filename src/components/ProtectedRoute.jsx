import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="p-8 text-center">Loading session...</div>;

  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.system_role)) {
    // Redirect to their own valid dashboard if they try to open another role's URL
    const fallback =
      user.system_role === 'admin'
        ? '/dashboard/admin'
        : user.system_role === 'team_lead'
        ? '/dashboard/lead'
        : '/dashboard/user';
    return <Navigate to={fallback} replace />;
  }

  return children;
}