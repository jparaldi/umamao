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
  availableSlots: [
    {
      id: 'slot-1',
      startsAt: '2026-11-26T15:00:00.000Z',
      endsAt: '2026-11-26T18:00:00.000Z',
    },
  ],
};

describe('ProfessionalProfileView', () => {
  it('prompts anonymous visitors to sign in with return URL', () => {
    render(<ProfessionalProfileView initialUser={null} professional={sampleProfessional} />);
    expect(screen.getByText('Demonstração')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Entrar para solicitar horário' })).toHaveAttribute(
      'href',
      `/entrar?next=${encodeURIComponent(`/profissionais/${sampleProfessional.id}`)}`,
    );
  });

  it('submits a pending booking request for signed-in customers without claiming confirmation', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ booking: { id: 'b-1', status: 'pending' } }), { status: 201 }),
    );

    render(
      <ProfessionalProfileView
        initialUser={{
          id: 'cust-1',
          name: 'Ana',
          email: 'ana@test.com',
          role: 'customer',
          isDemo: false,
        }}
        professional={sampleProfessional}
      />,
    );

    await user.type(screen.getByLabelText('Observações (opcional)'), 'Trazer produtos básicos');
    await user.click(screen.getByRole('button', { name: 'Solicitar agendamento' }));

    expect(await screen.findByText(/Solicitação enviada como/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Acompanhar em Meus pedidos' })).toHaveAttribute(
      'href',
      '/meus-pedidos',
    );
  });
});
