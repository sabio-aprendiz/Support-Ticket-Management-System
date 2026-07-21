import type { CreateCommentInput } from '@stms/shared';
import { apiRequest, type GetUserId } from '@/api/client';
import type { CommentResponse } from '@/types/api';

export function createCommentsApi(getUserId: GetUserId) {
  return {
    create(ticketId: string, input: CreateCommentInput) {
      return apiRequest<CommentResponse>(`/tickets/${ticketId}/comments`, getUserId, {
        method: 'POST',
        body: JSON.stringify(input),
      });
    },
  };
}
