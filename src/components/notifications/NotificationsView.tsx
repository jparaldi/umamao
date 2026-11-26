'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { InAppNotification } from '../../server/services/notificationService';
import { SiteHeader, type HeaderUser } from '../layout/SiteHeader';
import shared from '../shared/page.module.css';

export function NotificationsView({
  user,
  initialNotifications,
}: {
  user: HeaderUser;
  initialNotifications: InAppNotification[];
}) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const unreadCount = notifications.filter((notification) => !notification.isRead).length;

  async function markAsRead(notificationId: string) {
    setFeedback(null);
    setBusyId(notificationId);
    try {
      const res = await fetch(`/api/notifications/${notificationId}`, { method: 'PATCH' });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFeedback(data.error ?? 'Não foi possível marcar a notificação como lida.');
        return;
      }
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId ? { ...notification, isRead: true } : notification,
        ),
      );
    } catch {
      setFeedback('Erro de conexão ao atualizar a notificação.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className={shared.shell}>
      <SiteHeader initialUser={user} />
      <main id="conteudo" tabIndex={-1} className={shared.stack}>
        <div className={shared.pageHeader}>
          <h1>Notificações</h1>
          <p className={shared.subtitle}>
            {unreadCount === 0
              ? 'Você está em dia com suas notificações.'
              : `Você tem ${unreadCount} notificação(ões) não lida(s).`}
          </p>
        </div>
        {feedback && <p className={shared.alertError} role="alert">{feedback}</p>}
        {notifications.length === 0 ? (
          <section className={`${shared.card} ${shared.stack}`}>
            <p style={{ margin: 0 }}>Você ainda não recebeu notificações.</p>
          </section>
        ) : (
          <section className={shared.stack} aria-label="Todas as notificações">
            {notifications.map((notification) => (
              <article
                key={notification.id}
                className={`${shared.card} ${shared.stack}`}
                aria-label={notification.isRead ? 'Notificação lida' : 'Notificação não lida'}
              >
                <div className={shared.row} style={{ justifyContent: 'space-between' }}>
                  <h2 style={{ margin: 0, fontSize: '1.1rem' }}>{notification.title}</h2>
                  {!notification.isRead && <span className={shared.badge}>Não lida</span>}
                </div>
                <p style={{ margin: 0 }}>{notification.message}</p>
                <time className={shared.muted} dateTime={notification.createdAt}>
                  {new Date(notification.createdAt).toLocaleString('pt-BR', {
                    timeZone: 'America/Sao_Paulo',
                  })}
                </time>
                <div className={shared.row}>
                  <Link href={notification.href} className={shared.secondaryBtn}>
                    Abrir
                  </Link>
                  {!notification.isRead && (
                    <button
                      type="button"
                      className={shared.primaryBtn}
                      disabled={busyId === notification.id}
                      onClick={() => markAsRead(notification.id)}
                    >
                      {busyId === notification.id ? 'Salvando...' : 'Marcar como lida'}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
