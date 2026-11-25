// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SiteHeader } from '../../src/components/layout/SiteHeader';

const pushMock = vi.fn();
const refreshMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, refresh: refreshMock }),
}));

afterEach(() => {
  cleanup();
  pushMock.mockReset();
  refreshMock.mockReset();
  vi.restoreAllMocks();
});

describe('SiteHeader', () => {
  it('shows sign-in and professional links when logged out and handles logout', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    const { rerender } = render(<SiteHeader initialUser={null} />);
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/entrar');
    expect(screen.getByRole('link', { name: 'Para profissionais' })).toHaveAttribute(
      'href',
      '/entrar?role=professional',
    );

    rerender(
      <SiteHeader
        initialUser={{
          id: '1',
          name: 'Ana',
          email: 'ana@test.com',
          role: 'customer',
          isDemo: false,
        }}
      />,
    );
    expect(screen.getByRole('link', { name: 'Meus pedidos' })).toHaveAttribute('href', '/meus-pedidos');
    expect(screen.getByRole('link', { name: 'Favoritos' })).toHaveAttribute('href', '/favoritos');
    await user.click(screen.getByRole('button', { name: 'Sair' }));
    expect(pushMock).toHaveBeenCalledWith('/');
  });

  it('shows Painel profissional for professional and fetches session when initialUser is omitted', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          user: { id: '2', name: 'Carla', email: 'carla@test.com', role: 'professional', isDemo: true },
        }),
        { status: 200 },
      ),
    );
    render(<SiteHeader />);
    expect(await screen.findByRole('link', { name: 'Painel profissional' })).toHaveAttribute(
      'href',
      '/painel',
    );
  });
});
