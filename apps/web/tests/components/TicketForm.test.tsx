import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TicketForm } from '@/components/tickets/TicketForm';
import { renderWithProviders } from '../helpers/render';
import { mockCustomer } from '../helpers/mocks';
import { ApiError } from '@/api/client';

describe('TicketForm', () => {
  it('shows client validation errors on submit', async () => {
    const user = userEvent.setup();

    renderWithProviders(<TicketForm onSubmit={vi.fn()} />, {
      userId: mockCustomer.id,
    });

    await user.click(screen.getByRole('button', { name: 'Create Ticket' }));

    expect(await screen.findByLabelText(/title/i)).toHaveAccessibleDescription();
    expect(screen.getAllByText(/required|string must contain at least 1/i).length).toBeGreaterThan(0);
  });

  it('maps server validation errors to fields', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue(
      new ApiError('VALIDATION_ERROR', 'Request validation failed', 400, [
        { path: 'title', message: 'Title is required' },
      ]),
    );

    renderWithProviders(<TicketForm onSubmit={onSubmit} />, {
      userId: mockCustomer.id,
    });

    await user.type(screen.getByLabelText(/title/i), 'x');
    await user.type(screen.getByLabelText(/description/i), 'Valid description');
    await user.click(screen.getByRole('button', { name: 'Create Ticket' }));

    await waitFor(() => {
      expect(screen.getByText('Title is required')).toBeInTheDocument();
    });
  });
});
