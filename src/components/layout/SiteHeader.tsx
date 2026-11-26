'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { BrandLogo } from '../brand/BrandLogo';
import type { InAppNotification } from '../../server/services/notificationService';
import styles from './SiteHeader.module.css';

export interface HeaderUser {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'professional';
  isDemo: boolean;
}

export function SiteHeader({ initialUser }: { initialUser?: HeaderUser | null }) {
  const router = useRouter();
  const [fetchedUser, setFetchedUser] = useState<HeaderUser | null>(null);
  const [loggedOut, setLoggedOut] = useState(false);

  useEffect(() => {
    if (initialUser !== undefined) {
      return;
    }
    let active = true;
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: { user?: HeaderUser | null }) => {
        if (active) {
          setFetchedUser(data.user ?? null);
        }
      })
      .catch(() => {
        if (active) setFetchedUser(null);
      });
    return () => {
      active = false;
    };
  }, [initialUser]);

  const user = loggedOut ? null : initialUser !== undefined ? initialUser : fetchedUser;

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setLoggedOut(true);
    setFetchedUser(null);
    router.push('/');
    router.refresh();
  }

  return (
    <>
      <a className={styles.skip} href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="Umamao — início">
          <BrandLogo variant="header" />
          <span>umamao</span>
        </Link>
        <nav aria-label="Navegação principal" className={styles.nav}>
          <Link href="/profissionais" className={styles.navLink}>
            Profissionais
          </Link>
          {user?.role === 'customer' && (
            <Link href="/meus-pedidos" className={styles.navLink}>
              Meus pedidos
            </Link>
          )}
          {user?.role === 'customer' && (
            <Link href="/favoritos" className={styles.navLink}>
              Favoritos
            </Link>
          )}
          {user?.role === 'professional' && (
            <Link href="/painel" className={styles.navLink}>
              Painel profissional
            </Link>
          )}
          {user ? (
            <>
              <NotificationCenter key={user.id} />
              <span className={styles.userTag}>{user.name}</span>
              <button type="button" className={styles.logoutBtn} onClick={handleLogout}>
                Sair
              </button>
            </>
          ) : (
            <>
              <Link href="/entrar?role=professional" className={styles.navLink}>
                Para profissionais
              </Link>
              <Link href="/entrar" className={styles.primaryLink}>
                Entrar
              </Link>
            </>
          )}
        </nav>
      </header>
    </>
  );
}

function NotificationCenter() {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);
  const [error, setError] = useState<string | null>(null);
  const loaded = useRef(false);

  async function loadNotifications() {
    if (loaded.current) return;
    setError(null);
    try {
      const res = await fetch('/api/notifications');
      const data = (await res.json()) as {
        notifications?: InAppNotification[];
        error?: string;
      };
      if (!res.ok || !data.notifications) {
        throw new Error(data.error ?? 'Não foi possível carregar as notificações.');
      }
      setNotifications(data.notifications);
      loaded.current = true;
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Erro de conexão ao carregar as notificações.',
      );
    }
  }

  async function markAsRead(notificationId: string) {
    setError(null);
    try {
      const res = await fetch(`/api/notifications/${notificationId}`, { method: 'PATCH' });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Não foi possível marcar a notificação como lida.');
        return;
      }
      setNotifications((current) =>
        current.map((item) =>
          item.id === notificationId ? { ...item, isRead: true } : item,
        ),
      );
    } catch {
      setError('Erro de conexão ao atualizar a notificação.');
    }
  }

  const unreadCount = notifications.filter((notification) => !notification.isRead).length;
  return (
    <details
      className={styles.notificationCenter}
      onToggle={(event) => {
        if (event.currentTarget.open) void loadNotifications();
      }}
    >
      <summary aria-label={`Notificações. ${unreadCount} não lidas`}>
        Notificações{unreadCount > 0 ? ` (${unreadCount})` : ''}
      </summary>
      <div className={styles.notificationMenu} aria-label="Notificações recentes">
        <strong>Notificações recentes</strong>
        {error && <p role="alert">{error}</p>}
        {notifications.length === 0 && !error ? (
          <p>Você não tem notificações.</p>
        ) : (
          notifications.slice(0, 5).map((notification) => (
            <article key={notification.id} className={styles.notificationItem}>
              <Link href={notification.href} className={notification.isRead ? '' : styles.unreadNotification}>
                <strong>{notification.title}</strong>
                <span>{notification.message}</span>
              </Link>
              {!notification.isRead && (
                <button type="button" onClick={() => markAsRead(notification.id)}>
                  Marcar como lida
                </button>
              )}
            </article>
          ))
        )}
        <Link href="/notificacoes">Ver todas</Link>
      </div>
    </details>
  );
}
