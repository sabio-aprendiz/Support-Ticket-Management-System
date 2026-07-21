import type { CreateTicketInput, UpdateTicketInput } from '@stms/shared';
import { apiRequest, type GetUserId } from '@/api/client';
import type {
  PaginatedResponse,
  TicketDetailResponse,
  TicketListFilters,
  TicketResponse,
} from '@/types/api';

function buildQuery(filters: TicketListFilters): string {
  const params = new URLSearchParams();

  if (filters.page) params.set('page', String(filters.page));
  if (filters.limit) params.set('limit', String(filters.limit));
  if (filters.q) params.set('q', filters.q);
  if (filters.status?.length) params.set('status', filters.status.join(','));
  if (filters.priority?.length) params.set('priority', filters.priority.join(','));
  if (filters.assignedTo) params.set('assignedTo', filters.assignedTo);

  const query = params.toString();
  return query ? `?${query}` : '';
}

export function createTicketsApi(getUserId: GetUserId) {
  return {
    list(filters: TicketListFilters = {}) {
      return apiRequest<PaginatedResponse<TicketResponse>>(
        `/tickets${buildQuery(filters)}`,
        getUserId,
      );
    },

    getById(id: string) {
      return apiRequest<TicketDetailResponse>(`/tickets/${id}`, getUserId);
    },

    create(input: CreateTicketInput) {
      return apiRequest<TicketResponse>('/tickets', getUserId, {
        method: 'POST',
        body: JSON.stringify(input),
      });
    },

    update(id: string, input: UpdateTicketInput) {
      return apiRequest<TicketResponse>(`/tickets/${id}`, getUserId, {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
    },
  };
}
