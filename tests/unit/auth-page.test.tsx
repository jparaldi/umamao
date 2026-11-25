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
  it('registers a professional account with categories and redirects to /painel', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      if (String(input).includes('/api/auth/register')) {
        return new Response(
          JSON.stringify({
            user: {
              id: 'pro-1',
              name: 'Pedro Silva',
              email: 'pedro@test.com',
              role: 'professional',
              isDemo: false,
            },
          }),
          { status: 201 },
        );
      }
      return new Response(JSON.stringify({ user: null }), { status: 200 });
    });

    render(<AuthView initialRole="professional" />);
    expect(screen.getByText(/não aparece no perfil público/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText('Nome completo'), 'Pedro Silva');
    await user.type(screen.getByLabelText('E-mail'), 'pedro@test.com');
    await user.type(screen.getByLabelText('Senha'), 'password123');
    await user.type(screen.getByLabelText('Região de atendimento (bairro ou cidade)'), 'Pinheiros, SP');
    await user.type(screen.getByLabelText('WhatsApp com DDD'), '11999998888');
    await user.type(screen.getByLabelText('Apresentação do seu trabalho'), 'Serviços elétricos residenciais.');
    await user.click(screen.getByLabelText('Serviços elétricos'));
    await user.click(screen.getByRole('button', { name: 'Criar conta e continuar' }));

    expect(pushMock).toHaveBeenCalledWith('/painel');
  });

  it('submits login, handles errors, and respects safe nextPath', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ user: null }), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'E-mail ou senha inválidos.' }), { status: 401 }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: { id: '1', name: 'Ana', email: 'ana@test.com', role: 'customer', isDemo: false },
          }),
          { status: 200 },
        ),
      );

    render(<AuthView nextPath="/profissionais/123" />);
    await user.type(screen.getByLabelText('E-mail'), 'ana@test.com');
    await user.type(screen.getByLabelText('Senha'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha inválidos.');

    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(pushMock).toHaveBeenCalledWith('/profissionais/123');
  });
});
