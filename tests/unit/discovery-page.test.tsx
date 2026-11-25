// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DiscoveryView } from '../../src/components/discovery/DiscoveryView';

const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, refresh: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  pushMock.mockReset();
});

describe('DiscoveryView', () => {
  it('displays demo badges, honest missing ratings, and has no price filter', () => {
    render(
      <DiscoveryView
        initialUser={null}
        initialFilters={{ category: '', location: '', availability: '', minRating: '' }}
        initialProfessionals={[
          {
            id: '1',
            name: 'Carla Nogueira',
            bio: 'Limpeza detalhada.',
            serviceRegion: 'Pinheiros, São Paulo',
            categories: ['cleaning'],
            ratingAverage: 4.9,
            ratingCount: 18,
            availableSlotsCount: 2,
            nextSlotStartsAt: '2026-11-26T15:00:00.000Z',
            isDemo: true,
          },
          {
            id: '2',
            name: 'Diego Ferreira',
            bio: 'Pintura residencial.',
            serviceRegion: 'Santana, São Paulo',
            categories: ['painting'],
            ratingAverage: null,
            ratingCount: 0,
            availableSlotsCount: 0,
            nextSlotStartsAt: null,
            isDemo: false,
          },
        ]}
      />,
    );

    expect(screen.getByText('Demonstração')).toBeInTheDocument();
    expect(screen.getByText('Sem avaliações ainda')).toBeInTheDocument();
    expect(screen.queryByLabelText(/preço/i)).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Ver perfil e horários' })).toHaveLength(2);
  });

  it('marks saved professionals as favorites for a signed-in customer', () => {
    render(
      <DiscoveryView
        initialUser={{
          id: 'customer-1',
          name: 'Ana',
          email: 'ana@test.com',
          role: 'customer',
          isDemo: false,
        }}
        initialFavoriteIds={['1']}
        initialFilters={{ category: '', location: '', availability: '', minRating: '' }}
        initialProfessionals={[
          {
            id: '1',
            name: 'Carla Nogueira',
            bio: 'Limpeza detalhada.',
            serviceRegion: 'Pinheiros, São Paulo',
            categories: ['cleaning'],
            ratingAverage: 4.9,
            ratingCount: 18,
            availableSlotsCount: 2,
            nextSlotStartsAt: '2026-11-26T15:00:00.000Z',
            isDemo: true,
          },
        ]}
      />,
    );

    expect(screen.getByRole('button', { name: 'Remover dos favoritos' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('submits filter changes into query string', async () => {
    const user = userEvent.setup();
    render(
      <DiscoveryView
        initialUser={null}
        initialFilters={{ category: '', location: '', availability: '', minRating: '' }}
        initialProfessionals={[]}
      />,
    );

    await user.selectOptions(screen.getByLabelText('Categoria'), 'electrical');
    await user.type(screen.getByLabelText('Bairro ou cidade'), 'Vila Mariana');
    await user.click(screen.getByLabelText('Somente com horários disponíveis'));
    await user.click(screen.getByRole('button', { name: 'Aplicar filtros' }));

    expect(pushMock).toHaveBeenCalledWith(
      '/profissionais?category=electrical&location=Vila+Mariana&availability=available',
    );
  });

  it('offers explicit sorting and preserves it in the search URL', async () => {
    const user = userEvent.setup();
    render(
      <DiscoveryView
        initialUser={null}
        initialFilters={{ category: '', location: '', availability: '', minRating: '' }}
        initialProfessionals={[]}
      />,
    );

    await user.selectOptions(screen.getByLabelText('Ordenar por'), 'name');
    await user.click(screen.getByRole('button', { name: 'Aplicar filtros' }));
    expect(pushMock).toHaveBeenCalledWith('/profissionais?sort=name');
  });
});
