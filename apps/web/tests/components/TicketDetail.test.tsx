import { describe, expect, it, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TicketDetail } from '@/components/tickets/TicketDetail';
import { renderWithProviders } from '../helpers/render';
import { createMockTicketDetail, mockAdmin, mockAgent, mockCustomer } from '../helpers/mocks';
import { ApiError } from '@/api/client';

const mutateAsync = vi.fn();

vi.mock('@/hooks/useUpdateTicket', () => ({
  useUpdateTicket: () => ({
    mutateAsync,
    isPending: false,
  }),
}));

vi.mock('@/hooks/useCreateComment', () => ({
  useCreateComment: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}));

vi.mock('@/hooks/useUsers', () => ({
  useUsers: () => ({
    data: [mockAdmin, mockAgent],
    isLoading: false,
  }),
}));

describe('TicketDetail', () => {
  beforeEach(() => {
    mutateAsync.mockReset();
  });

  it('hides assign and priority controls for customer', () => {
    const ticket = createMockTicketDetail();

    renderWithProviders(<TicketDetail ticket={ticket} />, {
      userId: mockCustomer.id,
    });

    expect(screen.queryByLabelText('Priority')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Assignee')).not.toBeInTheDocument();
  });

  it('shows assign and priority controls for admin', () => {
    const ticket = createMockTicketDetail();

    renderWithProviders(<TicketDetail ticket={ticket} />, {
      userId: mockAdmin.id,
    });

    expect(screen.getByLabelText('Priority')).toBeInTheDocument();
    expect(screen.getByLabelText('Assignee')).toBeInTheDocument();
  });

  it('shows confirmation dialog before cancel', async () => {
    const user = userEvent.setup();
    const ticket = createMockTicketDetail({ status: 'OPEN' });
    mutateAsync.mockResolvedValue({ ...ticket, status: 'CANCELLED' });

    renderWithProviders(<TicketDetail ticket={ticket} />, {
      userId: mockAdmin.id,
    });

    await user.click(screen.getByLabelText('Status'));
    await user.click(screen.getByRole('option', { name: 'CANCELLED' }));

    expect(screen.getByText('Cancel ticket?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel Ticket' }));

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith({ status: 'CANCELLED' });
    });
  });

  it('shows snackbar on invalid status transition', async () => {
    const user = userEvent.setup();
    const ticket = createMockTicketDetail({ status: 'OPEN' });
    mutateAsync.mockRejectedValue(
      new ApiError('INVALID_STATUS_TRANSITION', 'Cannot transition from OPEN to CLOSED', 422),
    );

    renderWithProviders(<TicketDetail ticket={ticket} />, {
      userId: mockAdmin.id,
    });

    await user.click(screen.getByLabelText('Status'));
    await user.click(screen.getByRole('option', { name: 'IN PROGRESS' }));

    await waitFor(() => {
      expect(screen.getByText('Cannot transition from OPEN to CLOSED')).toBeInTheDocument();
    });
  });
});
