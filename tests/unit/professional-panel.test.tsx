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

const professionalBooking = {
  id: 'accepted',
  customerId: 'cust-1',
  customerName: 'Lucas',
  categoryId: 'cleaning',
  categoryName: 'Faxina',
  slotId: 'slot-1',
  startsAt: '2026-11-27T12:00:00.000Z',
  endsAt: '2026-11-27T15:00:00.000Z',
  notes: '',
  status: 'confirmed' as const,
  decisionReason: null,
  createdAt: '2026-11-25T15:00:00.000Z',
  decidedAt: '2026-11-25T16:00:00.000Z',
  completionReportedAt: null,
  completedAt: null,
  canReportCompletion: false,
};

describe('ProfessionalPanelView', () => {
  it('reports eligible work and lets the professional retry an unverifiable result', async () => {
    const saved = { id: professionalBooking.id, completionReportedAt: professionalBooking.endsAt, completedAt: null };
    const submit = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ error: 'A conclusão não foi registrada.' }), { status: 409 }))
      .mockRejectedValueOnce(new TypeError('Lost response'))
      .mockResolvedValueOnce(new Response(JSON.stringify({ booking: saved })));
    const user = userEvent.setup();
    render(<ProfessionalPanelView user={proUser} initialSlots={[]} initialBookings={[
      { ...professionalBooking, canReportCompletion: true },
      { ...professionalBooking, id: 'future' },
    ]} initialSummary={{ availableSlots: 0, pendingRequests: 0, confirmedBookings: 1 }} />);
    const report = () => screen.getByRole('button', { name: 'Informar que o serviço foi realizado' });
    await user.click(report());
    expect(await screen.findByRole('alert')).toHaveTextContent('A conclusão não foi registrada.');
    await user.click(report());
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível verificar o resultado.');
    await user.click(report());
    expect(await screen.findByText('Aguardando confirmação da conclusão')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Informar que o serviço foi realizado' })).toBeNull();
    expect(submit).toHaveBeenLastCalledWith('/api/bookings/accepted/completion', expect.objectContaining({
      body: JSON.stringify({ action: 'report' }),
    }));
  });

  it('explains the customer initiates contact on accepted and awaiting bookings', () => {
    render(<ProfessionalPanelView user={proUser} initialSlots={[]} initialBookings={[
      professionalBooking,
      { ...professionalBooking, id: 'reported', completionReportedAt: professionalBooking.endsAt },
    ]} initialSummary={{ availableSlots: 0, pendingRequests: 0, confirmedBookings: 0 }} />);
    expect(screen.getAllByText('O cliente inicia a conversa pelo WhatsApp.')).toHaveLength(2);
    expect(screen.queryByRole('link', { name: /WhatsApp/ })).toBeNull();
  });

  it('shows an overview based on complete dashboard totals', () => {
    render(
      <ProfessionalPanelView
        user={proUser}
        initialSlots={[]}
        initialBookings={[]}
        initialSummary={{ availableSlots: 3, pendingRequests: 2, confirmedBookings: 1 }}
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
            completionReportedAt: null,
            completedAt: null,
            canReportCompletion: false,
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
            completionReportedAt: null,
            completedAt: null,
            canReportCompletion: false,
          },
        ]}
        initialSummary={{ availableSlots: 0, pendingRequests: 2, confirmedBookings: 0 }}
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
            completionReportedAt: null,
            completedAt: null,
            canReportCompletion: false,
          },
        ]}
        initialSummary={{ availableSlots: 0, pendingRequests: 1, confirmedBookings: 0 }}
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
});
