// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MyBookingsView } from '../../src/components/bookings/MyBookingsView';
import type { CustomerBookingItem } from '../../src/server/services/bookingService';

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

function booking(
  id: string,
  status: CustomerBookingItem['status'],
  overrides: Partial<CustomerBookingItem> = {},
): CustomerBookingItem {
  return {
    id,
    professionalId: 'pro-1',
    professionalName: 'Carla',
    professionalRegion: 'Pinheiros',
    professionalIsDemo: false,
    categoryId: 'cleaning',
    categoryName: `Serviço ${id}`,
    slotId: `slot-${id}`,
    startsAt: '2030-11-27T12:00:00.000Z',
    endsAt: '2030-11-27T14:00:00.000Z',
    notes: '',
    status,
    decisionReason: null,
    createdAt: '2026-11-25T15:00:00.000Z',
    decidedAt: null,
    whatsappUrl: null,
    ...overrides,
  };
}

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

  it('submits a cancellation request and lets the customer confirm completion and review', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ changeRequest: { id: 'change-1' } }), { status: 201 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ booking: { status: 'completed' } }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ review: { id: 'review-1' } }), { status: 201 }),
      );
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const later = new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString();

    const { rerender } = render(
      <MyBookingsView
        user={customerUser}
        bookings={[
          {
            id: 'b-future',
            professionalId: 'p1',
            professionalName: 'Carla',
            professionalRegion: 'Pinheiros',
            professionalIsDemo: false,
            categoryId: 'cleaning',
            categoryName: 'Faxina',
            slotId: 's1',
            startsAt: tomorrow,
            endsAt: later,
            notes: '',
            status: 'confirmed',
            decisionReason: null,
            createdAt: new Date().toISOString(),
            decidedAt: new Date().toISOString(),
            whatsappUrl: null,
            candidateSlots: [{ id: 's2', startsAt: later, endsAt: new Date(Date.parse(later) + 2 * 60 * 60 * 1000).toISOString() }],
          },
        ]}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Solicitar cancelamento' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Solicitação de cancelamento enviada');
    expect(fetchSpy).toHaveBeenNthCalledWith(
      1,
      '/api/bookings/b-future/change-requests',
      expect.objectContaining({ method: 'POST' }),
    );

    rerender(
      <MyBookingsView
        user={customerUser}
        bookings={[
          {
            id: 'b-finished',
            professionalId: 'p1',
            professionalName: 'Carla',
            professionalRegion: 'Pinheiros',
            professionalIsDemo: false,
            categoryId: 'cleaning',
            categoryName: 'Faxina',
            slotId: 's1',
            startsAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
            endsAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
            notes: '',
            status: 'completion_pending',
            decisionReason: null,
            createdAt: new Date().toISOString(),
            decidedAt: new Date().toISOString(),
            whatsappUrl: null,
          },
          {
            id: 'b-completed',
            professionalId: 'p2',
            professionalName: 'Rafael',
            professionalRegion: 'Moema',
            professionalIsDemo: false,
            categoryId: 'electrical',
            categoryName: 'Elétrica',
            slotId: 's2',
            startsAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
            endsAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
            notes: '',
            status: 'completed',
            decisionReason: null,
            createdAt: new Date().toISOString(),
            decidedAt: new Date().toISOString(),
            whatsappUrl: null,
            reviewSubmitted: false,
          },
        ]}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Confirmar conclusão' }));
    expect(await screen.findByText(/Agora você pode avaliar/i)).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Sua avaliação'), '4');
    await user.type(screen.getByLabelText('Comentário (opcional)'), 'Atendimento muito bom.');
    await user.click(screen.getByRole('button', { name: 'Enviar avaliação' }));
    expect(await screen.findByText(/Avaliação enviada/i)).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });

  it('shows the empty state when the customer has no booking or custom request', () => {
    render(<MyBookingsView user={customerUser} bookings={[]} />);

    expect(screen.getByText('Você ainda não enviou solicitações')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Buscar profissionais' })).toHaveAttribute(
      'href',
      '/profissionais',
    );
  });

  it('filters closed and confirmed groups and renders custom-request statuses', async () => {
    const user = userEvent.setup();
    render(
      <MyBookingsView
        user={customerUser}
        bookings={[
          booking('pending', 'pending'),
          booking('confirmed', 'confirmed'),
          booking('completion', 'completion_pending'),
          booking('refused', 'refused', { decisionReason: 'Sem disponibilidade.' }),
          booking('expired', 'expired'),
          booking('cancelled', 'cancelled'),
          booking('completed', 'completed', { reviewSubmitted: true }),
        ]}
        customRequests={[
          {
            id: 'request-pending',
            title: 'Pedido pendente',
            details: 'Detalhes pendentes.',
            status: 'pending',
            createdAt: '2026-11-25T15:00:00.000Z',
            decidedAt: null,
            participantName: 'Carla',
            participantId: 'pro-1',
            participantRole: 'professional',
          },
          {
            id: 'request-accepted',
            title: 'Pedido aceito',
            details: 'Detalhes aceitos.',
            status: 'accepted',
            createdAt: '2026-11-25T15:00:00.000Z',
            decidedAt: '2026-11-25T16:00:00.000Z',
            participantName: 'Carla',
            participantId: 'pro-1',
            participantRole: 'professional',
          },
          {
            id: 'request-refused',
            title: 'Pedido recusado',
            details: 'Detalhes recusados.',
            status: 'refused',
            createdAt: '2026-11-25T15:00:00.000Z',
            decidedAt: '2026-11-25T16:00:00.000Z',
            participantName: 'Carla',
            participantId: 'pro-1',
            participantRole: 'professional',
          },
        ]}
      />,
    );

    expect(screen.getByText('Você já avaliou este atendimento.')).toBeInTheDocument();
    const bookingList = screen.getByRole('region', { name: 'Lista de solicitações' });
    await user.click(screen.getByRole('button', { name: 'Encerrados (4)' }));
    expect(within(bookingList).getByText('Recusado')).toBeInTheDocument();
    expect(within(bookingList).getByText('Expirado')).toBeInTheDocument();
    expect(within(bookingList).getByText('Cancelado')).toBeInTheDocument();
    expect(within(bookingList).getByText('Concluído')).toBeInTheDocument();
    expect(within(bookingList).queryByText('Pendente')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Confirmados (2)' }));
    expect(within(bookingList).getByText('Confirmado')).toBeInTheDocument();
    expect(within(bookingList).getByText('Aguardando conclusão')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Pendentes (1)' }));
    expect(within(bookingList).getByText('Pendente')).toBeInTheDocument();
    expect(screen.getByText('Pedido aceito')).toBeInTheDocument();
    expect(screen.getByText('Pedido recusado')).toBeInTheDocument();
    expect(screen.getByText('Pedido pendente')).toBeInTheDocument();
  });

  it('requests a reschedule and reports server and network failures', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'Horário indisponível.' }), { status: 409 }),
      )
      .mockRejectedValueOnce(new Error('offline'));
    const candidateStartsAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
    const candidateEndsAt = new Date(Date.now() + 50 * 60 * 60 * 1000).toISOString();
    render(
      <MyBookingsView
        user={customerUser}
        bookings={[
          booking('future', 'confirmed', {
            startsAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            candidateSlots: [
              { id: 'slot-option', startsAt: candidateStartsAt, endsAt: candidateEndsAt },
            ],
          }),
        ]}
      />,
    );

    await user.selectOptions(screen.getByLabelText('Reagendar para'), 'slot-option');
    await user.click(screen.getByRole('button', { name: 'Solicitar reagendamento' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Horário indisponível.');
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/bookings/future/change-requests',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ type: 'reschedule', targetSlotId: 'slot-option' }),
      }),
    );

    await user.click(screen.getByRole('button', { name: 'Solicitar cancelamento' }));
    expect(
      await screen.findByText('Erro de conexão ao solicitar a alteração.'),
    ).toBeInTheDocument();
  });
});
