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
const initialProfile = {
  name: 'Carla Nogueira',
  email: 'carla@test.com',
  bio: 'Limpeza residencial detalhada.',
  serviceRegion: 'Pinheiros, São Paulo',
  phoneWhatsapp: '5511999998888',
  categories: ['cleaning'],
};

describe('ProfessionalPanelView', () => {
  it('shows an overview based on complete dashboard totals', () => {
    render(
      <ProfessionalPanelView
        user={proUser}
        initialSlots={[]}
        initialBookings={[]}
        initialSummary={{ availableSlots: 3, pendingRequests: 2, confirmedBookings: 1 }}
        initialProfile={initialProfile}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Resumo da agenda' })).toBeInTheDocument();
    expect(screen.getByText('3', { selector: 'strong' })).toBeInTheDocument();
    expect(screen.getByText('2', { selector: 'strong' })).toBeInTheDocument();
    expect(screen.getByText('1', { selector: 'strong' })).toBeInTheDocument();
  });

  it('accepts a pending request and automatically marks competing pending requests on the same slot as refused', async () => {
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
            pendingRequestsCount: 2,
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
          {
            id: 'b-2',
            customerId: 'cust-2',
            customerName: 'Maria Souza',
            categoryId: 'cleaning',
            categoryName: 'Faxina e limpeza residencial',
            slotId: 'slot-1',
            startsAt: '2026-11-27T12:00:00.000Z',
            endsAt: '2026-11-27T15:00:00.000Z',
            notes: '',
            status: 'pending',
            decisionReason: null,
            createdAt: '2026-11-25T15:05:00.000Z',
            decidedAt: null,
          },
        ]}
        initialSummary={{ availableSlots: 0, pendingRequests: 2, confirmedBookings: 0 }}
        initialProfile={initialProfile}
      />,
    );

    const acceptButtons = screen.getAllByRole('button', { name: 'Aceitar' });
    await user.click(acceptButtons[0]!);

    expect(await screen.findByText(/Solicitação confirmada/i)).toBeInTheDocument();
    expect(screen.getByText('Confirmado')).toBeInTheDocument();
    expect(screen.getByText('Recusado')).toBeInTheDocument();
  });

  it('refuses a pending request and surfaces conflict errors honestly', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'Conflito de horário.' }), { status: 409 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ booking: { id: 'b-1', status: 'refused' } }), { status: 200 }),
      );

    render(
      <ProfessionalPanelView
        user={proUser}
        initialSlots={[]}
        initialBookings={[
          {
            id: 'b-1',
            customerId: 'cust-1',
            customerName: 'Lucas',
            categoryId: 'cleaning',
            categoryName: 'Faxina',
            slotId: 'slot-1',
            startsAt: '2026-11-27T12:00:00.000Z',
            endsAt: '2026-11-27T15:00:00.000Z',
            notes: '',
            status: 'pending',
            decisionReason: null,
            createdAt: '2026-11-25T15:00:00.000Z',
            decidedAt: null,
          },
        ]}
        initialSummary={{ availableSlots: 0, pendingRequests: 1, confirmedBookings: 0 }}
        initialProfile={initialProfile}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Aceitar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Conflito de horário.');

    await user.click(screen.getByRole('button', { name: 'Recusar' }));
    expect(await screen.findByText('Solicitação recusada.')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('publishes and removes availability slots, and shows empty states', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            slot: {
              id: 'new-slot',
              startsAt: '2026-12-01T12:00:00.000Z',
              endsAt: '2026-12-01T14:00:00.000Z',
              hasConfirmedBooking: false,
              pendingRequestsCount: 0,
            },
          }),
          { status: 201 },
        ),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    render(
      <ProfessionalPanelView
        user={proUser}
        initialSlots={[]}
        initialBookings={[]}
        initialSummary={{ availableSlots: 0, pendingRequests: 0, confirmedBookings: 0 }}
        initialProfile={initialProfile}
      />,
    );
    expect(screen.getByText('Nenhuma solicitação recebida até o momento.')).toBeInTheDocument();
    expect(screen.getByText('Você ainda não tem horários publicados.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Data'), '2026-12-01');
    await user.click(screen.getByRole('button', { name: 'Publicar horário' }));

    expect(await screen.findByText('Horário publicado com sucesso.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remover' }));
    expect(await screen.findByText('Horário removido.')).toBeInTheDocument();
  });

  it('saves edited professional profile fields', async () => {
    const user = userEvent.setup();
    const updatedProfile = {
      ...initialProfile,
      name: 'Carla Nogueira Lima',
      serviceRegion: 'Centro, São Paulo',
      categories: ['cleaning', 'electrical'],
    };
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ profile: updatedProfile }), { status: 200 }),
    );

    render(
      <ProfessionalPanelView
        user={proUser}
        initialSlots={[]}
        initialBookings={[]}
        initialSummary={{ availableSlots: 0, pendingRequests: 0, confirmedBookings: 0 }}
        initialProfile={initialProfile}
      />,
    );

    await user.clear(screen.getByLabelText('Nome completo'));
    await user.type(screen.getByLabelText('Nome completo'), updatedProfile.name);
    await user.clear(screen.getByLabelText('Região de atendimento'));
    await user.type(screen.getByLabelText('Região de atendimento'), updatedProfile.serviceRegion);
    await user.click(screen.getByLabelText('Serviços elétricos'));
    await user.click(screen.getByRole('button', { name: 'Salvar perfil' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Perfil atualizado');
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/professionals/me',
      expect.objectContaining({
        method: 'PUT',
        body: expect.stringContaining('"categories":["cleaning","electrical"]'),
      }),
    );
  });

  it('lets the addressed professional accept a pending custom request', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({ request: { id: 'custom-1', status: 'accepted' } }),
        { status: 200 },
      ),
    );

    render(
      <ProfessionalPanelView
        user={proUser}
        initialSlots={[]}
        initialBookings={[]}
        initialSummary={{ availableSlots: 0, pendingRequests: 0, confirmedBookings: 0 }}
        initialProfile={initialProfile}
        initialCustomRequests={[
          {
            id: 'custom-1',
            title: 'Instalação de ventilador',
            details: 'Preciso instalar dois ventiladores de teto.',
            status: 'pending',
            createdAt: '2026-11-25T15:00:00.000Z',
            decidedAt: null,
            participantName: 'Ana',
            participantId: 'customer-1',
            participantRole: 'customer',
          },
        ]}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Aceitar' }));
    expect(await screen.findByText('Pedido personalizado aceito.')).toBeInTheDocument();
    expect(screen.getByText('Aceito')).toBeInTheDocument();
  });

  it('proposes completion only after a confirmed booking’s scheduled end', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({ booking: { id: 'b-done', status: 'completion_pending' } }),
        { status: 200 },
      ),
    );
    const endedAt = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const startsAt = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();

    render(
      <ProfessionalPanelView
        user={proUser}
        initialSlots={[]}
        initialBookings={[
          {
            id: 'b-done',
            customerId: 'customer-1',
            customerName: 'Ana',
            categoryId: 'cleaning',
            categoryName: 'Faxina',
            slotId: 'slot-done',
            startsAt,
            endsAt: endedAt,
            notes: '',
            status: 'confirmed',
            decisionReason: null,
            createdAt: startsAt,
            decidedAt: startsAt,
          },
        ]}
        initialSummary={{ availableSlots: 0, pendingRequests: 0, confirmedBookings: 1 }}
        initialProfile={initialProfile}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Propor conclusão do atendimento' }));
    expect(await screen.findByText('Conclusão enviada ao cliente para confirmação.')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/bookings/b-done/completion',
      expect.objectContaining({ method: 'POST' }),
    );
    expect(screen.getByText('Aguardando conclusão')).toBeInTheDocument();
  });

  it('accepts cancellation and refuses reschedule requests from customers', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ changeRequest: { id: 'change-cancel', status: 'accepted' } }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ changeRequest: { id: 'change-reschedule', status: 'refused' } }), { status: 200 }),
      );
    render(
      <ProfessionalPanelView
        user={proUser}
        initialSlots={[]}
        initialBookings={[
          {
            id: 'booking-cancel',
            customerId: 'customer-1',
            customerName: 'Ana',
            categoryId: 'cleaning',
            categoryName: 'Faxina',
            slotId: 'slot-cancel',
            startsAt: '2026-11-27T12:00:00.000Z',
            endsAt: '2026-11-27T14:00:00.000Z',
            notes: '',
            status: 'confirmed',
            decisionReason: null,
            createdAt: '2026-11-25T15:00:00.000Z',
            decidedAt: '2026-11-25T16:00:00.000Z',
            pendingChangeRequest: {
              id: 'change-cancel',
              type: 'cancel',
              targetSlotId: null,
            },
          },
          {
            id: 'booking-reschedule',
            customerId: 'customer-2',
            customerName: 'Bia',
            categoryId: 'cleaning',
            categoryName: 'Faxina',
            slotId: 'slot-reschedule',
            startsAt: '2026-11-28T12:00:00.000Z',
            endsAt: '2026-11-28T14:00:00.000Z',
            notes: '',
            status: 'confirmed',
            decisionReason: null,
            createdAt: '2026-11-25T15:00:00.000Z',
            decidedAt: '2026-11-25T16:00:00.000Z',
            pendingChangeRequest: {
              id: 'change-reschedule',
              type: 'reschedule',
              targetSlotId: 'slot-new',
            },
          },
        ]}
        initialSummary={{ availableSlots: 0, pendingRequests: 0, confirmedBookings: 2 }}
        initialProfile={initialProfile}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Aceitar cancelamento' }));
    expect(await screen.findByText('Solicitação de alteração aceita.')).toBeInTheDocument();
    expect(screen.getByText('Cancelado')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Recusar alteração' }));
    expect(await screen.findByText('Solicitação de alteração recusada.')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenNthCalledWith(
      1,
      '/api/booking-change-requests/change-cancel/decision',
      expect.objectContaining({ method: 'POST' }),
    );
    expect(fetchSpy).toHaveBeenNthCalledWith(
      2,
      '/api/booking-change-requests/change-reschedule/decision',
      expect.objectContaining({ method: 'POST' }),
    );
  });
});
