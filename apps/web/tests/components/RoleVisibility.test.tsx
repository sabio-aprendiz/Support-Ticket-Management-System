import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { TicketListFiltersBar } from '@/components/tickets/TicketListFilters';
import { renderWithProviders } from '../helpers/render';
import { mockAdmin, mockCustomer } from '../helpers/mocks';

vi.mock('@/hooks/useUsers', () => ({
  useUsers: () => ({
    data: [mockAdmin],
    isLoading: false,
  }),
}));

describe('RoleVisibility', () => {
  it('hides staff filters for customer', () => {
    renderWithProviders(
      <TicketListFiltersBar filters={{ page: 1, limit: 20 }} onChange={vi.fn()} />,
      { userId: mockCustomer.id },
    );

    expect(screen.getByLabelText('Status')).toBeInTheDocument();
    expect(screen.queryByLabelText('Priority')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Assignee')).not.toBeInTheDocument();
  });

  it('shows staff filters for agent/admin', () => {
    renderWithProviders(
      <TicketListFiltersBar filters={{ page: 1, limit: 20 }} onChange={vi.fn()} />,
      { userId: mockAdmin.id },
    );

    expect(screen.getByLabelText('Priority')).toBeInTheDocument();
    expect(screen.getByLabelText('Assignee')).toBeInTheDocument();
  });
});
