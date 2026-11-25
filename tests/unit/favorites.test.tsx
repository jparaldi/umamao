// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FavoriteButton } from '../../src/components/favorites/FavoriteButton';
import { FavoritesView } from '../../src/components/favorites/FavoritesView';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const customer = {
  id: 'customer-1',
  name: 'Ana',
  email: 'ana@test.com',
  role: 'customer' as const,
  isDemo: false,
};

const professional = {
  id: '00000000-0000-4000-8000-000000000101',
  name: 'Carla Nogueira',
  bio: 'Limpeza residencial detalhada.',
  serviceRegion: 'Pinheiros, São Paulo',
  categories: ['cleaning'],
  ratingAverage: 4.9,
  ratingCount: 18,
  availableSlotsCount: 2,
  nextSlotStartsAt: '2026-11-26T15:00:00.000Z',
  isDemo: true,
};

describe('FavoriteButton', () => {
  it('saves and removes a favorite with an accessible state', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    render(
      <FavoriteButton
        professionalId={professional.id}
        initialSaved={false}
        onChange={onChange}
      />,
    );

    const button = screen.getByRole('button', { name: 'Salvar nos favoritos' });
    await user.click(button);
    expect(await screen.findByRole('button', { name: 'Remover dos favoritos' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(fetchSpy).toHaveBeenNthCalledWith(1, '/api/favorites', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ professionalId: professional.id }),
    });

    await user.click(screen.getByRole('button', { name: 'Remover dos favoritos' }));
    expect(await screen.findByRole('button', { name: 'Salvar nos favoritos' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(fetchSpy).toHaveBeenNthCalledWith(2, `/api/favorites/${professional.id}`, {
      method: 'DELETE',
    });
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it('keeps state unchanged and reports a failed save', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: 'Você pode salvar até 50 profissionais.' }), {
        status: 409,
      }),
    );
    render(<FavoriteButton professionalId={professional.id} initialSaved={false} />);

    await user.click(screen.getByRole('button', { name: 'Salvar nos favoritos' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Você pode salvar até 50 profissionais.',
    );
    expect(screen.getByRole('button', { name: 'Salvar nos favoritos' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });
});

describe('FavoritesView', () => {
  it('shows saved professionals and removes them from the visible list after success', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );
    render(<FavoritesView user={customer} initialFavorites={[professional]} />);

    expect(screen.getByRole('heading', { name: 'Meus favoritos' })).toBeInTheDocument();
    expect(screen.getByText('Carla Nogueira')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remover dos favoritos' }));
    expect(await screen.findByText(/Você ainda não salvou profissionais/i)).toBeInTheDocument();
  });
});
