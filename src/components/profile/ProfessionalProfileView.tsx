'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { formatBookingDateTimeBr } from '../../domain/booking';
import { findCategoryById } from '../../domain/categories';
import type { PublicProfessionalDetail } from '../../server/services/discoveryService';
import { FavoriteButton } from '../favorites/FavoriteButton';
import { SiteHeader, type HeaderUser } from '../layout/SiteHeader';
import shared from '../shared/page.module.css';

interface ProfessionalProfileViewProps {
  initialUser: HeaderUser | null;
  initialFavorite?: boolean;
  professional: PublicProfessionalDetail;
}

export function ProfessionalProfileView({
  initialUser,
  initialFavorite = false,
  professional,
}: ProfessionalProfileViewProps) {
  const [selectedSlotId, setSelectedSlotId] = useState(professional.availableSlots[0]?.id ?? '');
  const [selectedCategoryId, setSelectedCategoryId] = useState(professional.categories[0] ?? '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [customDetails, setCustomDetails] = useState('');
  const [customSubmitting, setCustomSubmitting] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);
  const [createdCustomRequest, setCreatedCustomRequest] = useState(false);

  async function handleRequestBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!selectedSlotId) {
      setError('Escolha um horário disponível antes de enviar.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          professionalId: professional.id,
          slotId: selectedSlotId,
          categoryId: selectedCategoryId,
          notes,
        }),
      });
      const data = (await res.json()) as { booking?: { id: string }; error?: string };
      if (!res.ok || !data.booking) {
        setError(data.error ?? 'Não foi possível enviar sua solicitação.');
        return;
      }
      setCreatedBookingId(data.booking.id);
    } catch {
      setError(
        'Erro de conexão ao enviar a solicitação. Verifique Meus pedidos antes de tentar novamente.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCustomRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCustomError(null);
    setCustomSubmitting(true);
    try {
      const res = await fetch('/api/custom-requests', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          professionalId: professional.id,
          title: customTitle,
          details: customDetails,
        }),
      });
      const data = (await res.json()) as { request?: { id: string }; error?: string };
      if (!res.ok || !data.request) {
        setCustomError(data.error ?? 'Não foi possível enviar o pedido personalizado.');
        return;
      }
      setCreatedCustomRequest(true);
    } catch {
      setCustomError('Erro de conexão ao enviar o pedido personalizado.');
    } finally {
      setCustomSubmitting(false);
    }
  }

  return (
    <div className={shared.shell}>
      <SiteHeader initialUser={initialUser} />
      <main id="conteudo" tabIndex={-1} className={shared.stack}>
        <div>
          <Link href="/profissionais" className={shared.muted}>
            ← Voltar para a busca
          </Link>
        </div>

        <section className={`${shared.card} ${shared.stack}`} aria-labelledby="perfil-nome">
          <div className={shared.row} style={{ justifyContent: 'space-between' }}>
            <h1 id="perfil-nome" style={{ margin: 0 }}>
              {professional.name}
            </h1>
            {professional.isDemo && (
              <span className={`${shared.badge} ${shared.badgeDemo}`}>Demonstração</span>
            )}
          </div>

          <p className={shared.muted} style={{ margin: 0 }}>
            Região de atendimento: <strong>{professional.serviceRegion}</strong>
          </p>

          <div className={shared.row}>
            {professional.categories.map((catId) => (
              <span key={catId} className={shared.badge}>
                {findCategoryById(catId)?.name ?? catId}
              </span>
            ))}
          </div>

          <p style={{ margin: 0, lineHeight: 1.6 }}>{professional.bio}</p>

          <p className={shared.muted} style={{ margin: 0 }}>
            {professional.ratingAverage !== null
              ? `Avaliação: ${professional.ratingAverage.toFixed(1)} (${professional.ratingCount} avaliações)`
              : 'Sem avaliações ainda'}
          </p>

          <p className={shared.muted} style={{ margin: 0 }}>
            O contato por WhatsApp é liberado somente após o profissional confirmar seu horário.
          </p>
          {initialUser?.role === 'customer' && (
            <FavoriteButton
              professionalId={professional.id}
              initialSaved={initialFavorite}
            />
          )}
        </section>

        {professional.reviews.length > 0 && (
          <section className={`${shared.card} ${shared.stack}`} aria-labelledby="avaliacoes-titulo">
            <h2 id="avaliacoes-titulo" style={{ margin: 0 }}>Avaliações de atendimentos concluídos</h2>
            {professional.reviews.map((review, index) => (
              <article key={`${review.createdAt}-${index}`} className={shared.stack}>
                <div className={shared.row} style={{ justifyContent: 'space-between' }}>
                  <strong>{review.rating} de 5 estrelas</strong>
                  <time className={shared.muted} dateTime={review.createdAt}>
                    {new Date(review.createdAt).toLocaleDateString('pt-BR', {
                      timeZone: 'America/Sao_Paulo',
                    })}
                  </time>
                </div>
                {review.text && <p style={{ margin: 0 }}>{review.text}</p>}
              </article>
            ))}
          </section>
        )}

        {professional.isDemo && professional.portfolio.length > 0 && (
          <section className={`${shared.card} ${shared.stack}`} aria-labelledby="trabalhos-demo">
            <div className={shared.stack} style={{ gap: 6 }}>
              <h2 id="trabalhos-demo" style={{ margin: 0 }}>
                Trabalhos de demonstração
              </h2>
              <p className={shared.muted} style={{ margin: 0 }}>
                Exemplos ilustrativos, não são fotos de trabalhos reais.
              </p>
            </div>
            <div className={shared.grid}>
              {professional.portfolio.map((work) => (
                <article key={work.title} className={`${shared.card} ${shared.stack}`}>
                  <span className={shared.badge}>
                    {findCategoryById(work.categoryId)?.name ?? work.categoryId}
                  </span>
                  <h3 style={{ margin: 0 }}>{work.title}</h3>
                  <p className={shared.muted} style={{ margin: 0 }}>
                    {work.description}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className={`${shared.card} ${shared.stack}`} aria-labelledby="horarios-titulo">
          <h2 id="horarios-titulo" style={{ margin: 0 }}>
            Horários disponíveis
          </h2>

          {professional.availableSlots.length === 0 ? (
            <p className={shared.muted} style={{ margin: 0 }}>
              Este profissional não possui horários disponíveis publicados no momento.
            </p>
          ) : createdBookingId ? (
            <div className={shared.stack} role="status">
              <p className={shared.alertSuccess} style={{ margin: 0 }}>
                Solicitação enviada como <strong>pendente</strong>. Aguarde o profissional aceitar ou
                recusar o horário.
              </p>
              <div className={shared.row}>
                <Link href="/meus-pedidos" className={shared.primaryBtn}>
                  Acompanhar em Meus pedidos
                </Link>
              </div>
            </div>
          ) : !initialUser ? (
            <div className={shared.stack}>
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {professional.availableSlots.map((slot) => (
                  <li key={slot.id} style={{ marginBottom: 6 }}>
                    {formatBookingDateTimeBr(slot.startsAt)} até{' '}
                    {formatBookingDateTimeBr(slot.endsAt).slice(11)}
                  </li>
                ))}
              </ul>
              <p className={shared.muted} style={{ margin: 0 }}>
                Entre com sua conta de cliente para solicitar um destes horários.
              </p>
              <div>
                <Link
                  href={`/entrar?next=${encodeURIComponent(`/profissionais/${professional.id}`)}`}
                  className={shared.primaryBtn}
                >
                  Entrar para solicitar horário
                </Link>
              </div>
            </div>
          ) : initialUser.role !== 'customer' ? (
            <p className={shared.muted} style={{ margin: 0 }}>
              Você está conectado como profissional. Para solicitar serviços, entre com uma conta de
              cliente.
            </p>
          ) : (
            <form className={shared.stack} onSubmit={handleRequestBooking}>
              <div className={shared.field}>
                <label htmlFor="booking-category">Serviço desejado</label>
                <select
                  id="booking-category"
                  className={shared.select}
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                >
                  {professional.categories.map((catId) => (
                    <option key={catId} value={catId}>
                      {findCategoryById(catId)?.name ?? catId}
                    </option>
                  ))}
                </select>
              </div>

              <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
                <legend style={{ fontWeight: 600, marginBottom: 8 }}>Escolha um horário</legend>
                <div className={shared.stack} style={{ gap: 8 }}>
                  {professional.availableSlots.map((slot) => (
                    <label
                      key={slot.id}
                      className={shared.row}
                      style={{
                        padding: '10px 14px',
                        border: '1px solid var(--line)',
                        borderRadius: 10,
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        name="slotId"
                        value={slot.id}
                        checked={selectedSlotId === slot.id}
                        onChange={() => setSelectedSlotId(slot.id)}
                      />
                      <span>
                        {formatBookingDateTimeBr(slot.startsAt)} até{' '}
                        {formatBookingDateTimeBr(slot.endsAt).slice(11)} (horário de Brasília)
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className={shared.field}>
                <label htmlFor="booking-notes">Observações (opcional)</label>
                <textarea
                  id="booking-notes"
                  className={shared.textarea}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={300}
                  placeholder="Descreva brevemente o serviço. Preço e detalhes finais são combinados no WhatsApp após confirmação."
                />
              </div>

              {error && (
                <p className={shared.alertError} role="alert">
                  {error}
                </p>
              )}

              <div>
                <button type="submit" className={shared.primaryBtn} disabled={submitting}>
                  {submitting ? 'Enviando solicitação...' : 'Solicitar agendamento'}
                </button>
              </div>
            </form>
          )}
        </section>

        <section className={`${shared.card} ${shared.stack}`} aria-labelledby="pedido-personalizado">
          <h2 id="pedido-personalizado" style={{ margin: 0 }}>Precisa de um serviço personalizado?</h2>
          <p className={shared.muted} style={{ margin: 0 }}>
            Descreva o que precisa diretamente para {professional.name}. Este pedido não reserva horário.
          </p>
          {createdCustomRequest ? (
            <div className={shared.stack} role="status">
              <p className={shared.alertSuccess} style={{ margin: 0 }}>
                Pedido personalizado enviado. Aguarde a resposta do profissional.
              </p>
              <Link href="/meus-pedidos" className={shared.primaryBtn} style={{ width: 'fit-content' }}>
                Acompanhar em Meus pedidos
              </Link>
            </div>
          ) : !initialUser ? (
            <Link
              href={`/entrar?next=${encodeURIComponent(`/profissionais/${professional.id}`)}`}
              className={shared.primaryBtn}
              style={{ width: 'fit-content' }}
            >
              Entrar para enviar um pedido
            </Link>
          ) : initialUser.role !== 'customer' ? (
            <p className={shared.muted} style={{ margin: 0 }}>
              Entre com uma conta de cliente para enviar um pedido personalizado.
            </p>
          ) : (
            <form className={shared.stack} onSubmit={handleCustomRequest}>
              <div className={shared.field}>
                <label htmlFor="custom-request-title">Resumo do serviço</label>
                <input
                  id="custom-request-title"
                  className={shared.input}
                  value={customTitle}
                  onChange={(event) => setCustomTitle(event.target.value)}
                  minLength={4}
                  maxLength={100}
                  required
                />
              </div>
              <div className={shared.field}>
                <label htmlFor="custom-request-details">Descreva o que precisa</label>
                <textarea
                  id="custom-request-details"
                  className={shared.textarea}
                  value={customDetails}
                  onChange={(event) => setCustomDetails(event.target.value)}
                  minLength={10}
                  maxLength={1000}
                  required
                />
              </div>
              {customError && <p className={shared.alertError} role="alert">{customError}</p>}
              <button type="submit" className={shared.primaryBtn} disabled={customSubmitting}>
                {customSubmitting ? 'Enviando...' : 'Enviar pedido personalizado'}
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
