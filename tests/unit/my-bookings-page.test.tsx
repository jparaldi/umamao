// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MyBookingsView } from '../../src/components/bookings/MyBookingsView';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const customerUser = {
  id: 'cust-1',
  name: 'Ana',
  email: 'ana@test.com',
  role: 'customer' as const,
  isDemo: false,
};

const acceptedBooking = {
  id: 'accepted',
  professionalId: 'pro-1',
  professionalName: 'Carla',
  professionalRegion: 'São Paulo',
  professionalIsDemo: false,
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
  whatsappUrl: 'https://wa.me/5511999990102?text=Ol%C3%A1',
};

describe('MyBookingsView', () => {
  it('confirms a saved report and recovers the saved outcome after a lost response', async () => {
    const reportedAt = acceptedBooking.endsAt;
    const completedAt = '2026-11-27T15:05:00.000Z';
    const submit = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ error: 'A confirmação não foi registrada.' }), { status: 409 }))
      .mockRejectedValueOnce(new TypeError('Lost response'))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        booking: { id: acceptedBooking.id, completionReportedAt: reportedAt, completedAt },
      })));
    const user = userEvent.setup();
    render(<MyBookingsView user={customerUser} bookings={[
      { ...acceptedBooking, completionReportedAt: reportedAt },
      { ...acceptedBooking, id: 'not-reported' },
    ]} />);
    const confirm = () => screen.getByRole('button', { name: 'Confirmar que o serviço foi realizado' });
    expect(screen.getAllByRole('button', { name: 'Confirmar que o serviço foi realizado' })).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Confirmados (2)' }));
    await user.click(confirm());
    expect(await screen.findByRole('alert')).toHaveTextContent('A confirmação não foi registrada.');
    await user.click(confirm());
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível verificar o resultado.');
    expect(screen.getByText('Aguardando confirmação da conclusão')).toBeInTheDocument();
    await user.click(confirm());
    expect(await screen.findByRole('status', { name: '' })).toHaveTextContent('Serviço concluído.');
    expect(submit).toHaveBeenLastCalledWith('/api/bookings/accepted/completion', expect.objectContaining({
      body: JSON.stringify({ action: 'confirm' }),
    }));
    await user.click(screen.getByRole('button', { name: 'Encerrados (1)' }));
    expect(screen.getByText('Concluído')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Abrir WhatsApp/ })).toBeNull();
  });

  it('keeps WhatsApp while waiting, hides it after closeout, and explains missing contact', () => {
    const reportedAt = acceptedBooking.endsAt;
    render(<MyBookingsView user={customerUser} bookings={[
      { ...acceptedBooking, categoryName: 'Em espera', completionReportedAt: reportedAt },
      { ...acceptedBooking, id: 'finished', categoryName: 'Finalizado', completionReportedAt: reportedAt, completedAt: reportedAt },
      { ...acceptedBooking, id: 'without-phone', categoryName: 'Sem contato', whatsappUrl: null },
    ]} />);

    const cards = screen.getAllByRole('article');
    expect(within(cards[0]!).getByText('Aguardando confirmação da conclusão')).toBeInTheDocument();
    expect(within(cards[0]!).getByRole('link', { name: /Abrir WhatsApp/ })).toBeInTheDocument();
    expect(within(cards[1]!).getByText('Concluído')).toBeInTheDocument();
    expect(within(cards[1]!).queryByRole('link', { name: /Abrir WhatsApp/ })).toBeNull();
    expect(within(cards[2]!).getByText('Contato por WhatsApp indisponível para este pedido.')).toBeInTheDocument();
  });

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
