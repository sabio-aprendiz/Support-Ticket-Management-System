import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UpdateTicketInput } from '@stms/shared';
import { useApi } from '@/context/ApiContext';

export function useUpdateTicket(ticketId: string) {
  const { tickets } = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateTicketInput) => tickets.update(ticketId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['ticket', ticketId] });
      void queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });
}
