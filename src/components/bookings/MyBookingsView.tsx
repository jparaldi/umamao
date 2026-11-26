'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { formatBookingDateTimeBr, getBookingStage, type BookingCompletion, type BookingStage } from '../../domain/booking';
import type { CustomerBookingItem } from '../../server/services/bookingService';
import { SiteHeader, type HeaderUser } from '../layout/SiteHeader';
import shared from '../shared/page.module.css';
import { BookingCompletionButton } from './BookingCompletionButton';
import { BookingPagination } from './BookingPagination';

const STATUS_META: Record<BookingStage, { label: string; badgeClass: string }> = {
  pending: { label: 'Pendente', badgeClass: shared.badgePending },
  confirmed: { label: 'Confirmado', badgeClass: shared.badgeConfirmed },
  refused: { label: 'Recusado', badgeClass: shared.badgeRefused },
  expired: { label: 'Expirado', badgeClass: shared.badgeExpired },
  awaiting_completion_confirmation: { label: 'Aguardando confirmação da conclusão', badgeClass: shared.badgePending },
  completed: { label: 'Concluído', badgeClass: shared.badgeConfirmed },
};

export function MyBookingsView({
  user,
  bookings: initialBookings,
  page = 1,
  hasNextPage = false,
}: {
  user: HeaderUser;
  bookings: CustomerBookingItem[];
  page?: number;
  hasNextPage?: boolean;
}) {
  const [savedCompletions, setSavedCompletions] = useState<Record<string, BookingCompletion>>({});
  const [notice, setNotice] = useState('');
  const noticeRef = useRef<HTMLParagraphElement>(null);
  const bookings = initialBookings.map((booking) => ({ ...booking, ...savedCompletions[booking.id] }));
  useEffect(() => {
    if (notice) noticeRef.current?.focus();
  }, [notice, savedCompletions]);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'pending' | 'confirmed' | 'closed'>(
    'all',
  );
  const pendingCount = bookings.filter((booking) => booking.status === 'pending').length;
  const confirmedCount = bookings.filter((booking) => booking.status === 'confirmed' && !booking.completedAt).length;
  const closedCount = bookings.length - pendingCount - confirmedCount;
  const visibleBookings = bookings.filter((booking) => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'closed') {
      return booking.status === 'refused' || booking.status === 'expired' || !!booking.completedAt;
    }
    if (selectedFilter === 'confirmed') return booking.status === 'confirmed' && !booking.completedAt;
    return booking.status === selectedFilter;
  });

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

        {notice && <p className={shared.alertSuccess} role="status" ref={noticeRef} tabIndex={-1}>{notice}</p>}
        {bookings.length === 0 ? (
          <section className={`${shared.card} ${shared.stack}`}>
            {page > 1 ? <h2 style={{ margin: 0 }}>Não há pedidos nesta página</h2> : (
              <>
                <h2 style={{ margin: 0 }}>Você ainda não enviou solicitações</h2>
                <p className={shared.muted} style={{ margin: 0 }}>
                  Busque um profissional, escolha um horário disponível e envie seu pedido.
                </p>
                <div>
                  <Link href="/profissionais" className={shared.primaryBtn}>Buscar profissionais</Link>
                </div>
              </>
            )}
          </section>
        ) : (
          <section className={shared.stack} aria-label="Lista de solicitações">
            <div className={shared.row} role="group" aria-label="Filtrar pedidos">
              <button
                type="button"
                className={selectedFilter === 'all' ? shared.primaryBtn : shared.secondaryBtn}
                aria-pressed={selectedFilter === 'all'}
                onClick={() => setSelectedFilter('all')}
              >
                Todos ({bookings.length})
              </button>
              <button
                type="button"
                className={
                  selectedFilter === 'pending' ? shared.primaryBtn : shared.secondaryBtn
                }
                aria-pressed={selectedFilter === 'pending'}
                onClick={() => setSelectedFilter('pending')}
              >
                Pendentes ({pendingCount})
              </button>
              <button
                type="button"
                className={
                  selectedFilter === 'confirmed' ? shared.primaryBtn : shared.secondaryBtn
                }
                aria-pressed={selectedFilter === 'confirmed'}
                onClick={() => setSelectedFilter('confirmed')}
              >
                Confirmados ({confirmedCount})
              </button>
              <button
                type="button"
                className={selectedFilter === 'closed' ? shared.primaryBtn : shared.secondaryBtn}
                aria-pressed={selectedFilter === 'closed'}
                onClick={() => setSelectedFilter('closed')}
              >
                Encerrados ({closedCount})
              </button>
            </div>

            {visibleBookings.length === 0 ? (
              <p className={shared.muted} role="status" style={{ margin: 0 }}>
                Não há pedidos neste grupo.
              </p>
            ) : visibleBookings.map((booking) => {
              const stage = getBookingStage(booking);
              const meta = STATUS_META[stage];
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

                  {booking.status === 'confirmed' && stage !== 'completed' && (booking.whatsappUrl ? (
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
                  ) : (
                    <p className={shared.muted} style={{ margin: 0 }}>
                      Contato por WhatsApp indisponível para este pedido.
                    </p>
                  ))}
                  {stage === 'awaiting_completion_confirmation' && (
                    <BookingCompletionButton
                      bookingId={booking.id}
                      action="confirm"
                      onSaved={(completion) => {
                        setSavedCompletions((previous) => ({ ...previous, [booking.id]: completion }));
                        setNotice('Serviço concluído. Você pode ver o pedido em Encerrados.');
                      }}
                    />
                  )}
                </article>
              );
            })}
          </section>
        )}
        <BookingPagination path="/meus-pedidos" page={page} hasNextPage={hasNextPage} />
      </main>
    </div>
  );
}
