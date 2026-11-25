// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProfessionalProfileView } from '../../src/components/profile/ProfessionalProfileView';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const sampleProfessional = {
  id: '00000000-0000-4000-8000-000000000101',
  name: 'Carla Nogueira',
  bio: 'Limpeza residencial detalhada.',
  serviceRegion: 'Pinheiros, São Paulo',
  categories: ['cleaning'],
  ratingAverage: 4.9,
  ratingCount: 18,
  availableSlotsCount: 1,
  nextSlotStartsAt: '2026-11-26T15:00:00.000Z',
  isDemo: true,
  portfolio: [
    {
      title: 'Cozinha e sala organizadas',
      categoryId: 'cleaning',
      description: 'Exemplo ilustrativo de organização e limpeza residencial.',
    },
  ],
  reviews: [],
  availableSlots: [
    {
      id: 'slot-1',
      startsAt: '2026-11-26T15:00:00.000Z',
      endsAt: '2026-11-26T18:00:00.000Z',
    },
  ],
};

describe('ProfessionalProfileView', () => {
  it('prompts anonymous visitors to sign in and explains restriction for professionals', () => {
    const { rerender } = render(
      <ProfessionalProfileView initialUser={null} professional={sampleProfessional} />,
    );
    expect(screen.getByText('Demonstração')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Trabalhos de demonstração' })).toBeInTheDocument();
    expect(screen.getByText('Cozinha e sala organizadas')).toBeInTheDocument();
    expect(screen.getByText(/exemplos ilustrativos, não são fotos de trabalhos reais/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Entrar para solicitar horário' })).toHaveAttribute(
      'href',
      `/entrar?next=${encodeURIComponent(`/profissionais/${sampleProfessional.id}`)}`,
    );

    rerender(
      <ProfessionalProfileView
        initialUser={{
          id: 'pro-1',
          name: 'Pro',
          email: 'pro@test.com',
          role: 'professional',
          isDemo: false,
        }}
        professional={sampleProfessional}
      />,
    );
    expect(screen.getByText(/conectado como profissional/i)).toBeInTheDocument();
  });

  it('handles empty availability, API error, and successful pending request submission', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'Horário já confirmado.' }), { status: 409 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ booking: { id: 'b-1', status: 'pending' } }), { status: 201 }),
      );

    const customer = {
      id: 'cust-1',
      name: 'Ana',
      email: 'ana@test.com',
      role: 'customer' as const,
      isDemo: false,
    };

    const { rerender } = render(
      <ProfessionalProfileView
        initialUser={customer}
        professional={{ ...sampleProfessional, availableSlots: [], availableSlotsCount: 0, ratingAverage: null }}
      />,
    );
    expect(screen.getByText(/não possui horários disponíveis/i)).toBeInTheDocument();
    expect(screen.getByText('Sem avaliações ainda')).toBeInTheDocument();

    rerender(<ProfessionalProfileView initialUser={customer} professional={sampleProfessional} />);
    await user.click(screen.getByRole('radio'));
    await user.type(screen.getByLabelText('Observações (opcional)'), 'Trazer produtos básicos');
    await user.click(screen.getByRole('button', { name: 'Solicitar agendamento' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Horário já confirmado.');

    await user.click(screen.getByRole('button', { name: 'Solicitar agendamento' }));
    expect(await screen.findByText(/Solicitação enviada como/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Acompanhar em Meus pedidos' })).toHaveAttribute(
      'href',
      '/meus-pedidos',
    );
  });

  it('sends a custom request directly to the professional without requiring an available slot', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ request: { id: 'custom-1', status: 'pending' } }), { status: 201 }),
    );
    const customer = {
      id: 'cust-1',
      name: 'Ana',
      email: 'ana@test.com',
      role: 'customer' as const,
      isDemo: false,
    };

    render(
      <ProfessionalProfileView
        initialUser={customer}
        professional={{ ...sampleProfessional, availableSlots: [], availableSlotsCount: 0 }}
      />,
    );
    await user.type(screen.getByLabelText('Resumo do serviço'), 'Instalação de ventilador');
    await user.type(
      screen.getByLabelText('Descreva o que precisa'),
      'Preciso instalar dois ventiladores de teto.',
    );
    await user.click(screen.getByRole('button', { name: 'Enviar pedido personalizado' }));

    expect(await screen.findByText(/Pedido personalizado enviado/i)).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/custom-requests',
      expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining(sampleProfessional.id),
      }),
    );
  });

  it('shows public reviews without exposing reviewer identity', () => {
    render(
      <ProfessionalProfileView
        initialUser={null}
        professional={{
          ...sampleProfessional,
          reviews: [
            {
              rating: 5,
              text: 'Atendimento cuidadoso.',
              createdAt: '2026-11-25T15:00:00.000Z',
            },
          ],
        }}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Avaliações de atendimentos concluídos' })).toBeInTheDocument();
    expect(screen.getByText('Atendimento cuidadoso.')).toBeInTheDocument();
    expect(screen.queryByText('Cliente reservado')).not.toBeInTheDocument();
  });
});
