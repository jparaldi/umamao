'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  formatBookingDateTimeBr,
  getBookingStage,
  type BookingCompletion,
  type BookingStage,
} from '../../domain/booking';
import type { CustomerBookingItem } from '../../server/services/bookingService';
import type { CustomServiceRequestItem } from '../../server/services/customServiceRequestService';
import { SiteHeader, type HeaderUser } from '../layout/SiteHeader';
import shared from '../shared/page.module.css';
import { BookingCompletionButton } from './BookingCompletionButton';
import { BookingPagination } from './BookingPagination';

const STATUS_META: Record<BookingStage, { label: string; badgeClass: string }> = {
  pending: { label: 'Pendente', badgeClass: shared.badgePending },
  confirmed: { label: 'Confirmado', badgeClass: shared.badgeConfirmed },
  refused: { label: 'Recusado', badgeClass: shared.badgeRefused },
  expired: { label: 'Expirado', badgeClass: shared.badgeExpired },
  cancelled: { label: 'Cancelado', badgeClass: shared.badgeRefused },
  awaiting_completion_confirmation: { label: 'Aguardando confirmação da conclusão', badgeClass: shared.badgePending },
  completed: { label: 'Concluído', badgeClass: shared.badgeConfirmed },
};

export function MyBookingsView({
  user,
  bookings: initialBookings,
  customRequests = [],
  page = 1,
  hasNextPage = false,
}: {
  user: HeaderUser;
  bookings: CustomerBookingItem[];
  customRequests?: CustomServiceRequestItem[];
  page?: number;
  hasNextPage?: boolean;
}) {
  const router = useRouter();
  const [savedCompletions, setSavedCompletions] = useState<Record<string, BookingCompletion>>({});
  const [submittedReviews, setSubmittedReviews] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState('');
  const noticeRef = useRef<HTMLParagraphElement>(null);
  const bookings = initialBookings.map((booking) => ({
    ...booking,
    ...savedCompletions[booking.id],
    reviewSubmitted: booking.reviewSubmitted || Boolean(submittedReviews[booking.id]),
  }));
  useEffect(() => {
    if (notice) noticeRef.current?.focus();
  }, [notice, savedCompletions]);

  const [actionFeedback, setActionFeedback] = useState<{
    bookingId: string;
    kind: 'error' | 'success';
    text: string;
  } | null>(null);
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);
  const [targetSlotIds, setTargetSlotIds] = useState<Record<string, string>>({});
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'pending' | 'confirmed' | 'closed'>(
    'all',
  );
  const pendingCount = bookings.filter((booking) => getBookingStage(booking) === 'pending').length;
  const confirmedCount = bookings.filter((booking) => {
    const stage = getBookingStage(booking);
    return stage === 'confirmed' || stage === 'awaiting_completion_confirmation';
  }).length;
  const closedCount = bookings.length - pendingCount - confirmedCount;
  const visibleBookings = bookings.filter((booking) => {
    const stage = getBookingStage(booking);
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'closed') {
      return stage === 'refused' || stage === 'expired' || stage === 'cancelled' || stage === 'completed';
    }
    if (selectedFilter === 'confirmed') {
      return stage === 'confirmed' || stage === 'awaiting_completion_confirmation';
    }
    return stage === selectedFilter;
  });

  async function submitChangeRequest(
    bookingId: string,
    type: 'cancel' | 'reschedule',
    targetSlotId?: string,
  ) {
    setActionFeedback(null);
    setBusyBookingId(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/change-requests`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type, targetSlotId }),
      });
      const data = (await res.json()) as { changeRequest?: { id: string }; error?: string };
      if (!res.ok || !data.changeRequest) {
        setActionFeedback({
          bookingId,
          kind: 'error',
          text: data.error ?? 'Não foi possível solicitar a alteração.',
        });
        return;
      }
      setActionFeedback({
        bookingId,
        kind: 'success',
        text: type === 'cancel'
          ? 'Solicitação de cancelamento enviada ao profissional.'
          : 'Solicitação de reagendamento enviada ao profissional.',
      });
      router.refresh();
    } catch {
      setActionFeedback({ bookingId, kind: 'error', text: 'Erro de conexão ao solicitar a alteração.' });
    } finally {
      setBusyBookingId(null);
    }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>, bookingId: string) {
    event.preventDefault();
    setActionFeedback(null);
    setBusyBookingId(bookingId);
    const formData = new FormData(event.currentTarget);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/reviews`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          rating: Number(formData.get('rating')),
          text: String(formData.get('text') ?? ''),
        }),
      });
      const data = (await res.json()) as { review?: { id: string }; error?: string };
      if (!res.ok || !data.review) {
        setActionFeedback({ bookingId, kind: 'error', text: data.error ?? 'Não foi possível enviar a avaliação.' });
        return;
      }
      setSubmittedReviews((current) => ({ ...current, [bookingId]: true }));
      setActionFeedback({ bookingId, kind: 'success', text: 'Avaliação enviada. Obrigado pelo retorno!' });
      router.refresh();
    } catch {
      setActionFeedback({ bookingId, kind: 'error', text: 'Erro de conexão ao enviar a avaliação.' });
    } finally {
      setBusyBookingId(null);
    }
  }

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
          page > 1 || customRequests.length === 0 ? (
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
          ) : null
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

                  {(booking.status === 'confirmed' || booking.status === 'completion_pending') && stage !== 'completed' && (booking.whatsappUrl ? (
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

                  {booking.pendingChangeRequest && (
                    <p className={shared.muted} role="status" style={{ margin: 0 }}>
                      Solicitação de {booking.pendingChangeRequest.type === 'cancel' ? 'cancelamento' : 'reagendamento'} aguardando resposta do profissional.
                    </p>
                  )}

                  {actionFeedback?.bookingId === booking.id && (
                    <p
                      className={actionFeedback.kind === 'error' ? shared.alertError : shared.alertSuccess}
                      role={actionFeedback.kind === 'error' ? 'alert' : 'status'}
                      style={{ margin: 0 }}
                    >
                      {actionFeedback.text}
                    </p>
                  )}

                  {stage === 'confirmed' &&
                    new Date(booking.startsAt).getTime() > Date.now() &&
                    !booking.pendingChangeRequest && (
                      <div className={shared.stack}>
                        <button
                          type="button"
                          className={shared.dangerBtn}
                          disabled={busyBookingId === booking.id}
                          onClick={() => submitChangeRequest(booking.id, 'cancel')}
                        >
                          Solicitar cancelamento
                        </button>
                        {(booking.candidateSlots?.length ?? 0) > 0 && (
                          <div className={shared.row}>
                            <label className={shared.field} htmlFor={`reschedule-${booking.id}`}>
                              Reagendar para
                              <select
                                id={`reschedule-${booking.id}`}
                                className={shared.select}
                                value={targetSlotIds[booking.id] ?? ''}
                                onChange={(event) =>
                                  setTargetSlotIds((current) => ({
                                    ...current,
                                    [booking.id]: event.target.value,
                                  }))
                                }
                              >
                                <option value="">Escolha um horário</option>
                                {booking.candidateSlots?.map((slot) => (
                                  <option key={slot.id} value={slot.id}>
                                    {formatBookingDateTimeBr(slot.startsAt)} até {formatBookingDateTimeBr(slot.endsAt).slice(11)}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <button
                              type="button"
                              className={shared.secondaryBtn}
                              disabled={busyBookingId === booking.id || !targetSlotIds[booking.id]}
                              onClick={() =>
                                submitChangeRequest(booking.id, 'reschedule', targetSlotIds[booking.id])
                              }
                            >
                              Solicitar reagendamento
                            </button>
                          </div>
                        )}
                      </div>
                    )}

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

                  {stage === 'completed' && !booking.reviewSubmitted && (
                    <form className={shared.stack} onSubmit={(event) => submitReview(event, booking.id)}>
                      <label className={shared.field} htmlFor={`review-rating-${booking.id}`}>
                        Sua avaliação
                        <select id={`review-rating-${booking.id}`} className={shared.select} name="rating" defaultValue="5">
                          {[5, 4, 3, 2, 1].map((rating) => (
                            <option key={rating} value={rating}>{rating} estrela{rating > 1 ? 's' : ''}</option>
                          ))}
                        </select>
                      </label>
                      <label className={shared.field} htmlFor={`review-text-${booking.id}`}>
                        Comentário (opcional)
                        <textarea id={`review-text-${booking.id}`} className={shared.textarea} name="text" maxLength={1000} />
                      </label>
                      <button type="submit" className={shared.primaryBtn} disabled={busyBookingId === booking.id}>
                        Enviar avaliação
                      </button>
                    </form>
                  )}
                  {stage === 'completed' && booking.reviewSubmitted && (
                    <p className={shared.muted} style={{ margin: 0 }}>Você já avaliou este atendimento.</p>
                  )}
                </article>
              );
            })}
          </section>
        )}
        <BookingPagination path="/meus-pedidos" page={page} hasNextPage={hasNextPage} />

        {customRequests.length > 0 && (
          <section className={`${shared.stack}`} aria-labelledby="meus-personalizados" style={{ marginTop: 28 }}>
            <h2 id="meus-personalizados" style={{ margin: 0 }}>Pedidos personalizados</h2>
            {customRequests.map((request) => (
              <article key={request.id} className={`${shared.card} ${shared.stack}`}>
                <div className={shared.row} style={{ justifyContent: 'space-between' }}>
                  <h3 style={{ margin: 0 }}>{request.title}</h3>
                  <span className={`${shared.badge} ${request.status === 'pending' ? shared.badgePending : request.status === 'accepted' ? shared.badgeConfirmed : shared.badgeRefused}`}>
                    {request.status === 'pending' ? 'Pendente' : request.status === 'accepted' ? 'Aceito' : 'Recusado'}
                  </span>
                </div>
                <p style={{ margin: 0 }}>{request.details}</p>
                <p className={shared.muted} style={{ margin: 0 }}>
                  Profissional: <strong>{request.participantName}</strong>
                </p>
                <Link href={`/profissionais/${request.participantId}`} className={shared.muted}>
                  Ver perfil profissional
                </Link>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
