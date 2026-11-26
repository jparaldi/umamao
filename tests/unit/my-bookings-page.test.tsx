// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MyBookingsView } from '../../src/components/bookings/MyBookingsView';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

afterEach(() => cleanup());

const customerUser = {
  id: 'cust-1',
  name: 'Ana',
  email: 'ana@test.com',
  role: 'customer' as const,
  isDemo: false,
};

describe('MyBookingsView', () => {
  it('shows WhatsApp handoff ONLY on confirmed bookings and displays text status for all states', () => {
    render(
      <MyBookingsView
        user={customerUser}
        bookings={[
          {
            id: 'b-pending',
            professionalId: 'p1',
            professionalName: 'Carla Nogueira',
            professionalRegion: 'Pinheiros, SP',
            professionalIsDemo: true,
            categoryId: 'cleaning',
            categoryName: 'Faxina e limpeza residencial',
            slotId: 's1',
            startsAt: '2026-11-27T12:00:00.000Z',
            endsAt: '2026-11-27T15:00:00.000Z',
            notes: '',
            status: 'pending',
            decisionReason: null,
            createdAt: '2026-11-25T15:00:00.000Z',
            decidedAt: null,
            completionReportedAt: null,
            completedAt: null,
            whatsappUrl: null,
          },
          {
            id: 'b-confirmed',
            professionalId: 'p2',
            professionalName: 'Rafael Oliveira',
            professionalRegion: 'Vila Mariana, SP',
            professionalIsDemo: true,
            categoryId: 'electrical',
            categoryName: 'Serviços elétricos',
            slotId: 's2',
            startsAt: '2026-11-28T13:00:00.000Z',
            endsAt: '2026-11-28T15:00:00.000Z',
            notes: 'Troca de chuveiro',
            status: 'confirmed',
            decisionReason: null,
            createdAt: '2026-11-25T15:00:00.000Z',
            decidedAt: '2026-11-25T16:00:00.000Z',
            completionReportedAt: null,
            completedAt: null,
            whatsappUrl: 'https://wa.me/5511999990102?text=Ol%C3%A1',
          },
        ]}
      />,
    );

    expect(screen.getByText('Pendente')).toBeInTheDocument();
    expect(screen.getByText('Confirmado')).toBeInTheDocument();
    const waLinks = screen.getAllByRole('link', { name: 'Abrir WhatsApp para combinar detalhes' });
    expect(waLinks).toHaveLength(1);
    expect(waLinks[0]).toHaveAttribute('href', 'https://wa.me/5511999990102?text=Ol%C3%A1');
  });

  it('filters requests by status group without changing the existing WhatsApp rule', async () => {
    const user = userEvent.setup();
    render(
      <MyBookingsView
        user={customerUser}
        bookings={[
          {
            id: 'b-pending',
            professionalId: 'p1',
            professionalName: 'Carla Nogueira',
            professionalRegion: 'Pinheiros, SP',
            professionalIsDemo: true,
            categoryId: 'cleaning',
            categoryName: 'Faxina e limpeza residencial',
            slotId: 's1',
            startsAt: '2026-11-27T12:00:00.000Z',
            endsAt: '2026-11-27T15:00:00.000Z',
            notes: '',
            status: 'pending',
            decisionReason: null,
            createdAt: '2026-11-25T15:00:00.000Z',
            decidedAt: null,
            completionReportedAt: null,
            completedAt: null,
            whatsappUrl: null,
          },
          {
            id: 'b-confirmed',
            professionalId: 'p2',
            professionalName: 'Rafael Oliveira',
            professionalRegion: 'Vila Mariana, SP',
            professionalIsDemo: true,
            categoryId: 'electrical',
            categoryName: 'Serviços elétricos',
            slotId: 's2',
            startsAt: '2026-11-28T13:00:00.000Z',
            endsAt: '2026-11-28T15:00:00.000Z',
            notes: '',
            status: 'confirmed',
            decisionReason: null,
            createdAt: '2026-11-25T15:00:00.000Z',
            decidedAt: '2026-11-25T16:00:00.000Z',
            completionReportedAt: null,
            completedAt: null,
            whatsappUrl: 'https://wa.me/5511999990102?text=Ol%C3%A1',
          },
        ]}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Confirmados (1)' }));
    expect(screen.getByText('Confirmado')).toBeInTheDocument();
    expect(screen.queryByText('Pendente')).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Abrir WhatsApp para combinar detalhes' }),
    ).toHaveAttribute('href', 'https://wa.me/5511999990102?text=Ol%C3%A1');

    await user.click(screen.getByRole('button', { name: 'Todos (2)' }));
    expect(screen.getByText('Pendente')).toBeInTheDocument();
  });
});
