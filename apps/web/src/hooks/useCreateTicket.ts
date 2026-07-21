import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreateTicketInput } from '@stms/shared';
import { useApi } from '@/context/ApiContext';

export function useCreateTicket() {
  const { tickets } = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTicketInput) => tickets.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });
}
