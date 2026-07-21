import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TicketList } from '@/components/tickets/TicketList';
import { renderWithProviders } from '../helpers/render';
import { createMockTicket } from '../helpers/mocks';

function createQueryResult(overrides: Record<string, unknown> = {}) {
  return {
    data: undefined,
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
    isFetching: false,
    ...overrides,
  } as never;
}

describe('TicketList', () => {
  it('shows loading skeleton while fetching', () => {
    renderWithProviders(
      <TicketList
        filters={{ page: 1, limit: 20 }}
        onFiltersChange={vi.fn()}
        query={createQueryResult({ isLoading: true })}
      />,
    );

    expect(screen.getByTestId('loading-skeleton')).toBeInTheDocument();
  });

  it('shows empty state when no tickets', () => {
    renderWithProviders(
      <TicketList
        filters={{ page: 1, limit: 20 }}
        onFiltersChange={vi.fn()}
        query={createQueryResult({
          data: { data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } },
        })}
      />,
    );

    expect(screen.getByText('No tickets yet')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create Ticket' })).toBeInTheDocument();
  });

  it('shows error alert with retry', async () => {
    const refetch = vi.fn();
    const user = userEvent.setup();

    renderWithProviders(
      <TicketList
        filters={{ page: 1, limit: 20 }}
        onFiltersChange={vi.fn()}
        query={createQueryResult({
          isError: true,
          error: new Error('Server error'),
          refetch,
        })}
      />,
    );

    expect(screen.getByText('Server error')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(refetch).toHaveBeenCalled();
  });

  it('renders ticket cards when data is available', () => {
    const ticket = createMockTicket();

    renderWithProviders(
      <TicketList
        filters={{ page: 1, limit: 20 }}
        onFiltersChange={vi.fn()}
        query={createQueryResult({
          data: {
            data: [ticket],
            meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
          },
        })}
      />,
    );

    expect(screen.getByText(ticket.title)).toBeInTheDocument();
  });
});
