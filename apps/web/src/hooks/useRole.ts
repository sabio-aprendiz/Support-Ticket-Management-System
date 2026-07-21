import { Role } from '@stms/shared';
import { useAuth } from '@/context/AuthContext';

export function useRole() {
  const { currentUser } = useAuth();

  return {
    role: currentUser?.role ?? null,
    isCustomer: currentUser?.role === Role.CUSTOMER,
    isAgent: currentUser?.role === Role.AGENT,
    isAdmin: currentUser?.role === Role.ADMIN,
    canAssign: currentUser?.role === Role.AGENT || currentUser?.role === Role.ADMIN,
    canChangePriority:
      currentUser?.role === Role.AGENT || currentUser?.role === Role.ADMIN,
    canUseStaffFilters:
      currentUser?.role === Role.AGENT || currentUser?.role === Role.ADMIN,
    canManageAgents: currentUser?.role === Role.ADMIN,
  };
}
