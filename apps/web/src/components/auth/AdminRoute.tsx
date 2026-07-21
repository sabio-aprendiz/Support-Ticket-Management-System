import { Navigate, Outlet } from 'react-router-dom';
import { useRole } from '@/hooks/useRole';

export function AdminRoute() {
  const { isAdmin } = useRole();

  if (!isAdmin) {
    return <Navigate to="/tickets" replace />;
  }

  return <Outlet />;
}
