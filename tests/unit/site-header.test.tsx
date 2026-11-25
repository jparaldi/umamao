// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SiteHeader } from '../../src/components/layout/SiteHeader';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

afterEach(() => cleanup());

describe('SiteHeader', () => {
  it('shows sign-in and professional links when logged out', () => {
    render(<SiteHeader initialUser={null} />);
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/entrar');
    expect(screen.getByRole('link', { name: 'Para profissionais' })).toHaveAttribute(
      'href',
      '/entrar?role=professional',
    );
  });

  it('shows Meus pedidos for customer and Painel profissional for professional', () => {
    const { rerender } = render(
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
    expect(screen.queryByRole('link', { name: 'Painel profissional' })).not.toBeInTheDocument();

    rerender(
      <SiteHeader
        initialUser={{
          id: '2',
          name: 'Carla',
          email: 'carla@test.com',
          role: 'professional',
          isDemo: false,
        }}
      />,
    );
    expect(screen.getByRole('link', { name: 'Painel profissional' })).toHaveAttribute('href', '/painel');
    expect(screen.queryByRole('link', { name: 'Meus pedidos' })).not.toBeInTheDocument();
  });
});
