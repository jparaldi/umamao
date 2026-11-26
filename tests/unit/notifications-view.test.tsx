// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NotificationsView } from '../../src/components/notifications/NotificationsView';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('NotificationsView', () => {
  it('marks a notification read and updates its unread count', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true }), { status: 200 }),
      );
    render(
      <NotificationsView
        user={{
          id: 'customer-1',
          name: 'Ana',
          email: 'ana@test.com',
          role: 'customer',
          isDemo: false,
        }}
        initialNotifications={[
          {
            id: 'notice-1',
            title: 'Novo pedido',
            message: 'Você recebeu uma atualização.',
            href: '/meus-pedidos',
            isRead: false,
            createdAt: '2026-11-25T15:00:00.000Z',
          },
        ]}
      />,
    );

    expect(screen.getByText('Você tem 1 notificação(ões) não lida(s).')).toBeInTheDocument();
    await user.click(
      within(screen.getByRole('main')).getByRole('button', { name: 'Marcar como lida' }),
    );
    expect(await screen.findByText('Você está em dia com suas notificações.')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenNthCalledWith(
      1,
      '/api/notifications/notice-1',
      { method: 'PATCH' },
    );
    expect(screen.queryByText('Não lida')).not.toBeInTheDocument();
  });

  it('shows the empty state when there are no notifications', () => {
    render(
      <NotificationsView
        user={{
          id: 'customer-1',
          name: 'Ana',
          email: 'ana@test.com',
          role: 'customer',
          isDemo: false,
        }}
        initialNotifications={[]}
      />,
    );

    expect(screen.getByText('Você está em dia com suas notificações.')).toBeInTheDocument();
    expect(screen.getByText('Você ainda não recebeu notificações.')).toBeInTheDocument();
  });

  it('surfaces server and connection errors without marking notifications read', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: 'Tente novamente mais tarde.' }), { status: 503 }),
      )
      .mockRejectedValueOnce(new Error('offline'));
    render(
      <NotificationsView
        user={{
          id: 'customer-1',
          name: 'Ana',
          email: 'ana@test.com',
          role: 'customer',
          isDemo: false,
        }}
        initialNotifications={[
          {
            id: 'notice-1',
            title: 'Novo pedido',
            message: 'Você recebeu uma atualização.',
            href: '/meus-pedidos',
            isRead: false,
            createdAt: '2026-11-25T15:00:00.000Z',
          },
        ]}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Marcar como lida' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Tente novamente mais tarde.');
    expect(screen.getByText('Você tem 1 notificação(ões) não lida(s).')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Marcar como lida' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Erro de conexão ao atualizar a notificação.');
  });
});
