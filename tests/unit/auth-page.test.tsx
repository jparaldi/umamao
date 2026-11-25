// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthView } from '../../src/components/auth/AuthView';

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

describe('AuthView', () => {
  it('switches to professional registration fields and explains WhatsApp privacy', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ user: null }), { status: 200 }),
    );
    render(<AuthView />);

    await user.click(screen.getByRole('button', { name: 'Criar conta' }));
    await user.click(screen.getByRole('radio', { name: 'Sou profissional' }));

    expect(screen.getByLabelText('Região de atendimento (bairro ou cidade)')).toBeInTheDocument();
    expect(screen.getByLabelText('WhatsApp com DDD')).toBeInTheDocument();
    expect(screen.getByText(/não aparece no perfil público/i)).toBeInTheDocument();
  });

  it('submits login and redirects to /meus-pedidos on success', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      if (String(input).includes('/api/auth/login')) {
        return new Response(
          JSON.stringify({
            user: { id: '1', name: 'Ana', email: 'ana@test.com', role: 'customer', isDemo: false },
          }),
          { status: 200 },
        );
      }
      return new Response(JSON.stringify({ user: null }), { status: 200 });
    });

    render(<AuthView />);
    await user.type(screen.getByLabelText('E-mail'), 'ana@test.com');
    await user.type(screen.getByLabelText('Senha'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/auth/login',
      expect.objectContaining({ method: 'POST' }),
    );
    expect(pushMock).toHaveBeenCalledWith('/meus-pedidos');
  });
});
