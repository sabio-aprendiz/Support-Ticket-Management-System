import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreateCommentInput } from '@stms/shared';
import { useApi } from '@/context/ApiContext';

export function useCreateComment(ticketId: string) {
  const { comments } = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateCommentInput) => comments.create(ticketId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['ticket', ticketId] });
    },
  });
}
