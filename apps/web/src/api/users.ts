import { apiRequest, type GetUserId } from '@/api/client';
import type { UserSummary } from '@/types/api';

export function createUsersApi(getUserId: GetUserId) {
  return {
    list(role?: string) {
      const query = role ? `?role=${encodeURIComponent(role)}` : '';
      return apiRequest<{ data: UserSummary[] }>(`/users${query}`, getUserId);
    },
  };
}
