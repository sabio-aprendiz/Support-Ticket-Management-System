import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Snackbar, Typography } from '@mui/material';
import { TicketForm } from '@/components/tickets/TicketForm';
import { useCreateTicket } from '@/hooks/useCreateTicket';
import type { CreateTicketInput } from '@stms/shared';

export function TicketCreatePage() {
  const navigate = useNavigate();
  const createTicket = useCreateTicket();
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const handleSubmit = async (data: CreateTicketInput) => {
    const ticket = await createTicket.mutateAsync(data);
    setSnackbarOpen(true);
    navigate(`/tickets/${ticket.id}`);
  };

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Create Ticket
      </Typography>
      <TicketForm
        onSubmit={handleSubmit}
        onCancel={() => navigate('/tickets')}
        isSubmitting={createTicket.isPending}
      />
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        message="Ticket created successfully"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </>
  );
}
