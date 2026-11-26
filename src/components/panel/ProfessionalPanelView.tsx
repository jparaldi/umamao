'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { formatBookingDateTimeBr, getBookingStage, type BookingStage } from '../../domain/booking';
import type { ProfessionalSlotItem } from '../../server/services/availabilityService';
import type { ProfessionalBookingItem } from '../../server/services/bookingService';
import type { ProfessionalDashboardSummary } from '../../server/services/professionalDashboardService';
import type { MyProfessionalProfile } from '../../server/services/professionalProfileService';
import type { CustomServiceRequestItem } from '../../server/services/customServiceRequestService';
import { SiteHeader, type HeaderUser } from '../layout/SiteHeader';
import { INITIAL_CATEGORIES } from '../../domain/categories';
import shared from '../shared/page.module.css';
import { BookingCompletionButton } from '../bookings/BookingCompletionButton';
import { BookingPagination } from '../bookings/BookingPagination';

const STATUS_META: Record<BookingStage, { label: string; badgeClass: string }> = {
  pending: { label: 'Pendente', badgeClass: shared.badgePending },
  confirmed: { label: 'Confirmado', badgeClass: shared.badgeConfirmed },
  refused: { label: 'Recusado', badgeClass: shared.badgeRefused },
  expired: { label: 'Expirado', badgeClass: shared.badgeExpired },
  cancelled: { label: 'Cancelado', badgeClass: shared.badgeRefused },
  awaiting_completion_confirmation: { label: 'Aguardando confirmação da conclusão', badgeClass: shared.badgePending },
  completed: { label: 'Concluído', badgeClass: shared.badgeConfirmed },
};

interface ProfessionalPanelViewProps {
  user: HeaderUser;
  initialSlots: ProfessionalSlotItem[];
  initialBookings: ProfessionalBookingItem[];
  initialSummary: ProfessionalDashboardSummary;
  initialProfile: MyProfessionalProfile;
  initialCustomRequests?: CustomServiceRequestItem[];
  page?: number;
  hasNextPage?: boolean;
}

export function ProfessionalPanelView({
  user,
  initialSlots,
  initialBookings,
  initialSummary,
  initialProfile,
  initialCustomRequests = [],
  page = 1,
  hasNextPage = false,
}: ProfessionalPanelViewProps) {
  const router = useRouter();
  const [slots, setSlots] = useState<ProfessionalSlotItem[]>(initialSlots);
  const [bookings, setBookings] = useState<ProfessionalBookingItem[]>(initialBookings);
  const [customRequests, setCustomRequests] = useState(initialCustomRequests);
  const [summary, setSummary] = useState(initialSummary);
  const [profileFeedback, setProfileFeedback] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [slotFeedback, setSlotFeedback] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [bookingFeedback, setBookingFeedback] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [completionNotice, setCompletionNotice] = useState<{ text: string } | null>(null);
  const completionNoticeRef = useRef<HTMLParagraphElement>(null);
  const [customFeedback, setCustomFeedback] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [profileName, setProfileName] = useState(initialProfile.name);
  const [profileBio, setProfileBio] = useState(initialProfile.bio);
  const [profileRegion, setProfileRegion] = useState(initialProfile.serviceRegion);
  const [profilePhone, setProfilePhone] = useState(initialProfile.phoneWhatsapp);
  const [profileCategories, setProfileCategories] = useState(initialProfile.categories);

  useEffect(() => {
    setSummary(initialSummary);
  }, [initialSummary]);
  useEffect(() => {
    if (completionNotice) completionNoticeRef.current?.focus();
  }, [completionNotice]);

  async function handleAddSlot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSlotFeedback(null);
    if (!date || !startTime || !endTime) {
      setSlotFeedback({ kind: 'error', text: 'Informe data, hora de início e hora de término.' });
      return;
    }

    const startsAt = `${date}T${startTime}:00-03:00`;
    const endsAt = `${date}T${endTime}:00-03:00`;

    setBusyId('add-slot');
    try {
      const res = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ startsAt, endsAt }),
      });
      const data = (await res.json()) as { slot?: ProfessionalSlotItem; error?: string };
      if (!res.ok || !data.slot) {
        setSlotFeedback({ kind: 'error', text: data.error ?? 'Não foi possível publicar o horário.' });
        return;
      }
      setSlots((prev) =>
        [...prev, data.slot!].sort(
          (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
        ),
      );
      setSlotFeedback({ kind: 'success', text: 'Horário publicado com sucesso.' });
      router.refresh();
    } catch {
      setSlotFeedback({ kind: 'error', text: 'Erro de conexão ao publicar o horário.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleProfileSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileFeedback(null);
    setBusyId('save-profile');
    try {
      const res = await fetch('/api/professionals/me', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: profileName,
          bio: profileBio,
          serviceRegion: profileRegion,
          phoneWhatsapp: profilePhone,
          categories: profileCategories,
        }),
      });
      const data = (await res.json()) as { profile?: MyProfessionalProfile; error?: string };
      if (!res.ok || !data.profile) {
        setProfileFeedback({ kind: 'error', text: data.error ?? 'Não foi possível salvar o perfil.' });
        return;
      }
      setProfileName(data.profile.name);
      setProfileBio(data.profile.bio);
      setProfileRegion(data.profile.serviceRegion);
      setProfilePhone(data.profile.phoneWhatsapp);
      setProfileCategories(data.profile.categories);
      setProfileFeedback({ kind: 'success', text: 'Perfil atualizado com sucesso.' });
      router.refresh();
    } catch {
      setProfileFeedback({ kind: 'error', text: 'Erro de conexão ao salvar o perfil.' });
    } finally {
      setBusyId(null);
    }
  }

  function toggleProfileCategory(categoryId: string) {
    setProfileCategories((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId],
    );
  }

  async function handleCustomDecision(requestId: string, decision: 'accept' | 'refuse') {
    setCustomFeedback(null);
    setBusyId(requestId);
    try {
      const res = await fetch(`/api/custom-requests/${requestId}/decision`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      const data = (await res.json()) as {
        request?: { id: string; status: 'accepted' | 'refused' };
        error?: string;
      };
      if (!res.ok || !data.request) {
        setCustomFeedback({ kind: 'error', text: data.error ?? 'Não foi possível registrar a decisão.' });
        return;
      }
      setCustomRequests((current) =>
        current.map((item) =>
          item.id === requestId ? { ...item, status: data.request!.status } : item,
        ),
      );
      setCustomFeedback({
        kind: 'success',
        text: data.request.status === 'accepted' ? 'Pedido personalizado aceito.' : 'Pedido personalizado recusado.',
      });
      router.refresh();
    } catch {
      setCustomFeedback({ kind: 'error', text: 'Erro de conexão ao registrar a decisão.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleChangeDecision(
    requestId: string,
    decision: 'accept' | 'refuse',
    bookingId: string,
  ) {
    setBookingFeedback(null);
    setBusyId(requestId);
    try {
      const res = await fetch(`/api/booking-change-requests/${requestId}/decision`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      const data = (await res.json()) as {
        changeRequest?: { id: string; status: 'accepted' | 'refused' };
        error?: string;
      };
      if (!res.ok || !data.changeRequest) {
        setBookingFeedback({ kind: 'error', text: data.error ?? 'Não foi possível registrar a decisão.' });
        return;
      }
      setBookings((current) =>
        current.map((booking) =>
          booking.id === bookingId
            ? {
                ...booking,
                status:
                  decision === 'accept' && bookings.find((item) => item.id === bookingId)?.pendingChangeRequest?.type === 'cancel'
                    ? 'cancelled'
                    : booking.status,
                pendingChangeRequest: null,
              }
            : booking,
        ),
      );
      setBookingFeedback({
        kind: 'success',
        text: decision === 'accept' ? 'Solicitação de alteração aceita.' : 'Solicitação de alteração recusada.',
      });
      router.refresh();
    } catch {
      setBookingFeedback({ kind: 'error', text: 'Erro de conexão ao registrar a decisão.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteSlot(slotId: string) {
    setSlotFeedback(null);
    setBusyId(slotId);
    try {
      const res = await fetch(`/api/availability/${slotId}`, { method: 'DELETE' });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setSlotFeedback({ kind: 'error', text: data.error ?? 'Não foi possível remover o horário.' });
        return;
      }
      setSlots((prev) => prev.filter((item) => item.id !== slotId));
      setSlotFeedback({ kind: 'success', text: 'Horário removido.' });
      router.refresh();
    } catch {
      setSlotFeedback({ kind: 'error', text: 'Erro de conexão ao remover o horário.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDecision(bookingId: string, decision: 'accept' | 'refuse') {
    setBookingFeedback(null);
    setBusyId(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/decision`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      const data = (await res.json()) as {
        booking?: { id: string; status: 'confirmed' | 'refused' };
        error?: string;
      };
      if (!res.ok || !data.booking) {
        setBookingFeedback({
          kind: 'error',
          text: data.error ?? 'Não foi possível registrar sua decisão.',
        });
        return;
      }

      const targetBooking = bookings.find((b) => b.id === bookingId);
      setBookings((prev) =>
        prev.map((item) => {
          if (item.id === bookingId) {
            return { ...item, status: data.booking!.status };
          }
          if (
            data.booking!.status === 'confirmed' &&
            targetBooking &&
            item.slotId === targetBooking.slotId &&
            item.status === 'pending'
          ) {
            return {
              ...item,
              status: 'refused',
              decisionReason: 'Horário confirmado para outra solicitação.',
            };
          }
          return item;
        }),
      );

      setBookingFeedback({
        kind: 'success',
        text:
          data.booking.status === 'confirmed'
            ? 'Solicitação confirmada! O cliente já pode entrar em contato pelo WhatsApp.'
            : 'Solicitação recusada.',
      });
      router.refresh();
    } catch {
      setBookingFeedback({ kind: 'error', text: 'Erro de conexão ao registrar a decisão.' });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className={shared.shell}>
      <SiteHeader initialUser={user} />
      <main id="conteudo" tabIndex={-1} className={shared.stack} style={{ gap: 28 }}>
        <div className={shared.pageHeader} style={{ marginBottom: 0 }}>
          <h1>Painel profissional</h1>
          <p className={shared.subtitle}>
            Gerencie seus horários disponíveis e decida as solicitações enviadas pelos clientes.
          </p>
        </div>

        <section className={`${shared.card} ${shared.stack}`} aria-labelledby="resumo-agenda">
          <h2 id="resumo-agenda" style={{ margin: 0 }}>
            Resumo da agenda
          </h2>
          <div className={shared.grid}>
            <article className={`${shared.card} ${shared.stack}`} style={{ gap: 6 }}>
              <strong style={{ fontSize: '1.6rem' }}>{summary.availableSlots}</strong>
              <span>Horários livres</span>
            </article>
            <article className={`${shared.card} ${shared.stack}`} style={{ gap: 6 }}>
              <strong style={{ fontSize: '1.6rem' }}>{summary.pendingRequests}</strong>
              <span>Solicitações pendentes</span>
            </article>
            <article className={`${shared.card} ${shared.stack}`} style={{ gap: 6 }}>
              <strong style={{ fontSize: '1.6rem' }}>{summary.confirmedBookings}</strong>
              <span>Agendamentos confirmados</span>
            </article>
          </div>
        </section>

        <section className={`${shared.card} ${shared.stack}`} aria-labelledby="perfil-profissional">
          <h2 id="perfil-profissional" style={{ margin: 0 }}>Meu perfil profissional</h2>
          <p className={shared.muted} style={{ margin: 0 }}>
            Atualize as informações que aparecem para clientes. Seu WhatsApp continua privado e só é compartilhado após a confirmação de um agendamento.
          </p>
          <form className={shared.stack} onSubmit={handleProfileSave}>
            <div className={shared.field}>
              <label htmlFor="profile-name">Nome completo</label>
              <input id="profile-name" className={shared.input} value={profileName} onChange={(event) => setProfileName(event.target.value)} minLength={2} maxLength={80} required />
            </div>
            <div className={shared.field}>
              <label htmlFor="profile-region">Região de atendimento</label>
              <input id="profile-region" className={shared.input} value={profileRegion} onChange={(event) => setProfileRegion(event.target.value)} minLength={2} maxLength={100} required />
            </div>
            <div className={shared.field}>
              <label htmlFor="profile-whatsapp">WhatsApp com DDD</label>
              <input id="profile-whatsapp" className={shared.input} value={profilePhone} onChange={(event) => setProfilePhone(event.target.value)} required />
            </div>
            <div className={shared.field}>
              <label htmlFor="profile-bio">Apresentação do seu trabalho</label>
              <textarea id="profile-bio" className={shared.textarea} value={profileBio} onChange={(event) => setProfileBio(event.target.value)} minLength={10} maxLength={500} required />
            </div>
            <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
              <legend style={{ fontWeight: 600, marginBottom: 8 }}>Categorias atendidas</legend>
              <div className={shared.stack} style={{ gap: 8 }}>
                {INITIAL_CATEGORIES.map((category) => (
                  <label key={category.id} className={shared.row} style={{ gap: 8, cursor: 'pointer' }}>
                    <input type="checkbox" checked={profileCategories.includes(category.id)} onChange={() => toggleProfileCategory(category.id)} />
                    <span>{category.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {profileFeedback && (
              <p className={profileFeedback.kind === 'error' ? shared.alertError : shared.alertSuccess} role={profileFeedback.kind === 'error' ? 'alert' : 'status'} style={{ margin: 0 }}>
                {profileFeedback.text}
              </p>
            )}
            <button type="submit" className={shared.primaryBtn} disabled={busyId === 'save-profile' || profileCategories.length === 0}>
              {busyId === 'save-profile' ? 'Salvando...' : 'Salvar perfil'}
            </button>
          </form>
        </section>

        <section className={`${shared.card} ${shared.stack}`} aria-labelledby="solicitacoes-titulo">
          <h2 id="solicitacoes-titulo" style={{ margin: 0 }}>
            Solicitações recebidas
          </h2>

          {bookingFeedback && (
            <p
              className={
                bookingFeedback.kind === 'error' ? shared.alertError : shared.alertSuccess
              }
              role={bookingFeedback.kind === 'error' ? 'alert' : 'status'}
              style={{ margin: 0 }}
            >
              {bookingFeedback.text}
            </p>
          )}

          {completionNotice && (
            <p className={shared.alertSuccess} role="status" ref={completionNoticeRef} tabIndex={-1}>
              {completionNotice.text}
            </p>
          )}
          {bookings.length === 0 ? (
            <p className={shared.muted} style={{ margin: 0 }}>
              {page > 1 ? 'Não há pedidos nesta página.' : 'Nenhuma solicitação recebida até o momento.'}
            </p>
          ) : (
            <div className={shared.stack}>
              {bookings.map((booking) => {
                const stage = getBookingStage(booking);
                const meta = STATUS_META[stage];
                return (
                  <article
                    key={booking.id}
                    style={{
                      border: '1px solid var(--line)',
                      borderRadius: 12,
                      padding: 16,
                    }}
                    className={shared.stack}
                  >
                    <div className={shared.row} style={{ justifyContent: 'space-between' }}>
                      <div className={shared.row}>
                        <strong>{booking.categoryName}</strong>
                        <span className={`${shared.badge} ${meta.badgeClass}`}>{meta.label}</span>
                      </div>
                      <span className={shared.muted}>
                        {formatBookingDateTimeBr(booking.startsAt)} até{' '}
                        {formatBookingDateTimeBr(booking.endsAt).slice(11)}
                      </span>
                    </div>

                    <p style={{ margin: 0 }}>
                      Cliente: <strong>{booking.customerName}</strong>
                    </p>

                    {booking.notes && (
                      <p className={shared.muted} style={{ margin: 0 }}>
                        Observação: {booking.notes}
                      </p>
                    )}

                    {(booking.status === 'confirmed' || booking.status === 'completion_pending') && stage !== 'completed' && (
                      <p className={shared.muted} style={{ margin: 0 }}>
                        O cliente inicia a conversa pelo WhatsApp.
                      </p>
                    )}
                    {stage === 'confirmed' && booking.canReportCompletion && (
                      <BookingCompletionButton
                        bookingId={booking.id}
                        action="report"
                        onSaved={(completion) => {
                          setBookings((previous) => previous.map((item) => (
                            item.id === booking.id ? { ...item, ...completion, canReportCompletion: false } : item
                          )));
                          setCompletionNotice({ text: completion.completedAt
                            ? 'Serviço concluído.'
                            : 'Serviço informado. O cliente já pode confirmar a conclusão.' });
                        }}
                      />
                    )}

                    {booking.status === 'pending' && (
                      <div className={shared.row}>
                        <button
                          type="button"
                          className={shared.primaryBtn}
                          disabled={busyId === booking.id}
                          onClick={() => handleDecision(booking.id, 'accept')}
                        >
                          Aceitar
                        </button>
                        <button
                          type="button"
                          className={shared.dangerBtn}
                          disabled={busyId === booking.id}
                          onClick={() => handleDecision(booking.id, 'refuse')}
                        >
                          Recusar
                        </button>
                      </div>
                    )}

                    {booking.pendingChangeRequest && (
                      <div className={shared.stack}>
                        <p className={shared.muted} style={{ margin: 0 }}>
                          Cliente solicitou {booking.pendingChangeRequest.type === 'cancel' ? 'cancelamento' : 'reagendamento'}.
                        </p>
                        <div className={shared.row}>
                          <button
                            type="button"
                            className={shared.primaryBtn}
                            disabled={busyId === booking.pendingChangeRequest.id}
                            onClick={() =>
                              handleChangeDecision(
                                booking.pendingChangeRequest!.id,
                                'accept',
                                booking.id,
                              )
                            }
                          >
                            Aceitar {booking.pendingChangeRequest.type === 'cancel' ? 'cancelamento' : 'reagendamento'}
                          </button>
                          <button
                            type="button"
                            className={shared.dangerBtn}
                            disabled={busyId === booking.pendingChangeRequest.id}
                            onClick={() =>
                              handleChangeDecision(
                                booking.pendingChangeRequest!.id,
                                'refuse',
                                booking.id,
                              )
                            }
                          >
                            Recusar alteração
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
          <BookingPagination path="/painel" page={page} hasNextPage={hasNextPage} />
        </section>

        <section className={`${shared.card} ${shared.stack}`} aria-labelledby="personalizados-titulo">
          <h2 id="personalizados-titulo" style={{ margin: 0 }}>Pedidos personalizados</h2>
          {customFeedback && (
            <p className={customFeedback.kind === 'error' ? shared.alertError : shared.alertSuccess} role={customFeedback.kind === 'error' ? 'alert' : 'status'} style={{ margin: 0 }}>
              {customFeedback.text}
            </p>
          )}
          {customRequests.length === 0 ? (
            <p className={shared.muted} style={{ margin: 0 }}>Nenhum pedido personalizado recebido.</p>
          ) : (
            <div className={shared.stack}>
              {customRequests.map((request) => (
                <article key={request.id} className={`${shared.card} ${shared.stack}`}>
                  <div className={shared.row} style={{ justifyContent: 'space-between' }}>
                    <h3 style={{ margin: 0 }}>{request.title}</h3>
                    <span className={`${shared.badge} ${request.status === 'pending' ? shared.badgePending : request.status === 'accepted' ? shared.badgeConfirmed : shared.badgeRefused}`}>
                      {request.status === 'pending' ? 'Pendente' : request.status === 'accepted' ? 'Aceito' : 'Recusado'}
                    </span>
                  </div>
                  <p style={{ margin: 0 }}>{request.details}</p>
                  <p className={shared.muted} style={{ margin: 0 }}>Cliente: {request.participantName}</p>
                  {request.status === 'pending' && (
                    <div className={shared.row}>
                      <button type="button" className={shared.primaryBtn} disabled={busyId === request.id} onClick={() => handleCustomDecision(request.id, 'accept')}>Aceitar</button>
                      <button type="button" className={shared.dangerBtn} disabled={busyId === request.id} onClick={() => handleCustomDecision(request.id, 'refuse')}>Recusar</button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className={`${shared.card} ${shared.stack}`} aria-labelledby="agenda-titulo">
          <h2 id="agenda-titulo" style={{ margin: 0 }}>
            Minha disponibilidade
          </h2>

          <form className={shared.grid} style={{ alignItems: 'end' }} onSubmit={handleAddSlot}>
            <div className={shared.field}>
              <label htmlFor="slot-date">Data</label>
              <input
                id="slot-date"
                type="date"
                className={shared.input}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div className={shared.field}>
              <label htmlFor="slot-start">Início (Brasília)</label>
              <input
                id="slot-start"
                type="time"
                className={shared.input}
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>
            <div className={shared.field}>
              <label htmlFor="slot-end">Término (Brasília)</label>
              <input
                id="slot-end"
                type="time"
                className={shared.input}
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
            <div>
              <button
                type="submit"
                className={shared.primaryBtn}
                disabled={busyId === 'add-slot'}
              >
                {busyId === 'add-slot' ? 'Publicando...' : 'Publicar horário'}
              </button>
            </div>
          </form>

          {slotFeedback && (
            <p
              className={slotFeedback.kind === 'error' ? shared.alertError : shared.alertSuccess}
              role={slotFeedback.kind === 'error' ? 'alert' : 'status'}
              style={{ margin: 0 }}
            >
              {slotFeedback.text}
            </p>
          )}

          {slots.length === 0 ? (
            <p className={shared.muted} style={{ margin: 0 }}>
              Você ainda não tem horários publicados.
            </p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }} className={shared.stack}>
              {slots.map((slot) => (
                <li
                  key={slot.id}
                  className={shared.row}
                  style={{
                    justifyContent: 'space-between',
                    border: '1px solid var(--line)',
                    borderRadius: 10,
                    padding: '12px 16px',
                  }}
                >
                  <div>
                    <strong>
                      {formatBookingDateTimeBr(slot.startsAt)} até{' '}
                      {formatBookingDateTimeBr(slot.endsAt).slice(11)}
                    </strong>
                    <div className={shared.muted}>
                      {slot.hasConfirmedBooking
                        ? 'Agendamento confirmado'
                        : slot.pendingRequestsCount > 0
                          ? `${slot.pendingRequestsCount} solicitação(ões) pendente(s)`
                          : 'Livre'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={shared.dangerBtn}
                    disabled={
                      busyId === slot.id ||
                      slot.hasConfirmedBooking ||
                      slot.pendingRequestsCount > 0
                    }
                    onClick={() => handleDeleteSlot(slot.id)}
                  >
                    Remover
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
