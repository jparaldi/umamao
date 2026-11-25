'use client';

import Link from 'next/link';
import { formatBookingDateTimeBr, type BookingStatus } from '../../domain/booking';
import type { CustomerBookingItem } from '../../server/services/bookingService';
import { SiteHeader, type HeaderUser } from '../layout/SiteHeader';
import shared from '../shared/page.module.css';

const STATUS_META: Record<BookingStatus, { label: string; badgeClass: string }> = {
  pending: { label: 'Pendente', badgeClass: shared.badgePending },
  confirmed: { label: 'Confirmado', badgeClass: shared.badgeConfirmed },
  refused: { label: 'Recusado', badgeClass: shared.badgeRefused },
  expired: { label: 'Expirado', badgeClass: shared.badgeExpired },
};

export function MyBookingsView({
  user,
  bookings,
}: {
  user: HeaderUser;
  bookings: CustomerBookingItem[];
}) {
  return (
    <div className={shared.shell}>
      <SiteHeader initialUser={user} />
      <main id="conteudo" tabIndex={-1}>
        <div className={shared.pageHeader}>
          <h1>Meus pedidos</h1>
          <p className={shared.subtitle}>
            Acompanhe o status das suas solicitações. O contato por WhatsApp fica disponível assim
            que o profissional confirmar o horário.
          </p>
        </div>

        {bookings.length === 0 ? (
          <section className={`${shared.card} ${shared.stack}`}>
            <h2 style={{ margin: 0 }}>Você ainda não enviou solicitações</h2>
            <p className={shared.muted} style={{ margin: 0 }}>
              Busque um profissional, escolha um horário disponível e envie seu pedido.
            </p>
            <div>
              <Link href="/profissionais" className={shared.primaryBtn}>
                Buscar profissionais
              </Link>
            </div>
          </section>
        ) : (
          <section className={shared.stack} aria-label="Lista de solicitações">
            {bookings.map((booking) => {
              const meta = STATUS_META[booking.status];
              return (
                <article key={booking.id} className={`${shared.card} ${shared.stack}`}>
                  <div className={shared.row} style={{ justifyContent: 'space-between' }}>
                    <div className={shared.row}>
                      <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{booking.categoryName}</h2>
                      <span className={`${shared.badge} ${meta.badgeClass}`}>{meta.label}</span>
                      {booking.professionalIsDemo && (
                        <span className={`${shared.badge} ${shared.badgeDemo}`}>Demonstração</span>
                      )}
                    </div>
                    <span className={shared.muted}>
                      {formatBookingDateTimeBr(booking.startsAt)} até{' '}
                      {formatBookingDateTimeBr(booking.endsAt).slice(11)}
                    </span>
                  </div>

                  <p style={{ margin: 0 }}>
                    Profissional: <strong>{booking.professionalName}</strong> ·{' '}
                    {booking.professionalRegion}
                  </p>

                  {booking.notes && (
                    <p className={shared.muted} style={{ margin: 0 }}>
                      Sua observação: {booking.notes}
                    </p>
                  )}

                  {booking.status === 'pending' && (
                    <p className={shared.muted} style={{ margin: 0 }}>
                      Aguardando resposta do profissional. Solicitações sem resposta expiram após 48
                      horas ou no horário agendado.
                    </p>
                  )}

                  {booking.decisionReason && (
                    <p className={shared.muted} style={{ margin: 0 }}>
                      Motivo: {booking.decisionReason}
                    </p>
                  )}

                  {booking.status === 'confirmed' && booking.whatsappUrl && (
                    <div className={shared.stack} style={{ gap: 8 }}>
                      <p className={shared.muted} style={{ margin: 0 }}>
                        Horário confirmado! Combine valor, materiais e detalhes do atendimento
                        diretamente no WhatsApp.
                      </p>
                      <div>
                        <a
                          href={booking.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={shared.whatsappBtn}
                        >
                          Abrir WhatsApp para combinar detalhes
                        </a>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
