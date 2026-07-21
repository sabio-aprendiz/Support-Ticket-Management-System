import type { CreateAgentInput, RemoveAgentInput } from '@stms/shared';
import { apiRequest, type GetAccessToken } from '@/api/client';
import type { UserSummary } from '@/types/api';

export interface RemoveAgentResponse {
  removedAgentId: string;
  reassignment: {
    strategy: RemoveAgentInput['reassignStrategy'];
    ticketsAffected: number;
    ticketsReassigned: number;
    ticketsUnassigned: number;
  };
}

export function createUsersApi(getAccessToken: GetAccessToken) {
  return {
    list(role?: string) {
      const query = role ? `?role=${encodeURIComponent(role)}` : '';
      return apiRequest<{ data: UserSummary[] }>(`/users${query}`, getAccessToken);
    },

    listAgents() {
      return apiRequest<{ data: UserSummary[] }>('/users/agents', getAccessToken);
    },

    createAgent(input: CreateAgentInput) {
      return apiRequest<UserSummary>('/users/agents', getAccessToken, {
        method: 'POST',
        body: JSON.stringify(input),
      });
    },

    removeAgent(agentId: string, input: RemoveAgentInput) {
      return apiRequest<RemoveAgentResponse>(`/users/agents/${agentId}`, getAccessToken, {
        method: 'DELETE',
        body: JSON.stringify(input),
      });
    },
  };
}
