// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProfessionalPanelView } from '../../src/components/panel/ProfessionalPanelView';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const proUser = {
  id: 'pro-1',
  name: 'Carla Nogueira',
  email: 'carla@test.com',
  role: 'professional' as const,
  isDemo: false,
};

describe('ProfessionalPanelView', () => {
  it('allows accepting a pending request and updates status honestly', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ booking: { id: 'b-1', status: 'confirmed' } }), { status: 200 }),
    );

    render(
      <ProfessionalPanelView
        user={proUser}
        initialSlots={[
          {
            id: 'slot-1',
            startsAt: '2026-11-27T12:00:00.000Z',
            endsAt: '2026-11-27T15:00:00.000Z',
            hasConfirmedBooking: false,
            pendingRequestsCount: 1,
          },
        ]}
        initialBookings={[
          {
            id: 'b-1',
            customerId: 'cust-1',
            customerName: 'Lucas Mendes',
            categoryId: 'cleaning',
            categoryName: 'Faxina e limpeza residencial',
            slotId: 'slot-1',
            startsAt: '2026-11-27T12:00:00.000Z',
            endsAt: '2026-11-27T15:00:00.000Z',
            notes: 'Apartamento',
            status: 'pending',
            decisionReason: null,
            createdAt: '2026-11-25T15:00:00.000Z',
            decidedAt: null,
          },
        ]}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Aceitar' }));
    expect(await screen.findByText(/Solicitação confirmada/i)).toBeInTheDocument();
    expect(screen.getByText('Confirmado')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Aceitar' })).not.toBeInTheDocument();
  });
});
