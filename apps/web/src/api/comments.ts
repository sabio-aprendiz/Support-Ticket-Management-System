import type { CreateCommentInput } from '@stms/shared';
import { apiRequest, type GetAccessToken } from '@/api/client';
import type { CommentResponse } from '@/types/api';

export function createCommentsApi(getAccessToken: GetAccessToken) {
  return {
    create(ticketId: string, input: CreateCommentInput) {
      return apiRequest<CommentResponse>(`/tickets/${ticketId}/comments`, getAccessToken, {
        method: 'POST',
        body: JSON.stringify(input),
      });
    },
  };
}
