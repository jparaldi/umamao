'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { formatBookingDateTimeBr } from '../../domain/booking';
import { findCategoryById, INITIAL_CATEGORIES } from '../../domain/categories';
import type { PublicProfessionalSummary } from '../../server/services/discoveryService';
import { FavoriteButton } from '../favorites/FavoriteButton';
import { SiteHeader, type HeaderUser } from '../layout/SiteHeader';
import shared from '../shared/page.module.css';

interface DiscoveryViewProps {
  initialUser: HeaderUser | null;
  initialProfessionals: PublicProfessionalSummary[];
  initialFavoriteIds?: string[];
  initialFilters: {
    category: string;
    location: string;
    availability: string;
    minRating: string;
    sort?: string;
  };
  initialError?: string | null;
}

export function DiscoveryView({
  initialUser,
  initialProfessionals,
  initialFavoriteIds = [],
  initialFilters,
  initialError,
}: DiscoveryViewProps) {
  const router = useRouter();
  const [category, setCategory] = useState(initialFilters.category);
  const [location, setLocation] = useState(initialFilters.location);
  const [onlyAvailable, setOnlyAvailable] = useState(initialFilters.availability === 'available');
  const [minRating, setMinRating] = useState(initialFilters.minRating);
  const [sort, setSort] = useState(initialFilters.sort ?? 'recommended');

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (location.trim()) params.set('location', location.trim());
    if (onlyAvailable) params.set('availability', 'available');
    if (minRating) params.set('minRating', minRating);
    if (sort !== 'recommended') params.set('sort', sort);
    const qs = params.toString();
    router.push(qs ? `/profissionais?${qs}` : '/profissionais');
  }

  return (
    <div className={shared.shell}>
      <SiteHeader initialUser={initialUser} />
      <main id="conteudo" tabIndex={-1}>
        <div className={shared.pageHeader}>
          <h1>Encontre profissionais</h1>
          <p className={shared.subtitle}>
            Filtre por categoria, bairro ou cidade, disponibilidade e avaliação. O orçamento é
            combinado diretamente pelo WhatsApp após a confirmação do horário.
          </p>
        </div>

        <form
          className={shared.card}
          style={{ marginBottom: 24 }}
          onSubmit={handleFilterSubmit}
          aria-label="Filtros de busca"
        >
          <div className={shared.grid} style={{ alignItems: 'end' }}>
            <div className={shared.field}>
              <label htmlFor="filtro-categoria">Categoria</label>
              <select
                id="filtro-categoria"
                className={shared.select}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Todas as categorias</option>
                {INITIAL_CATEGORIES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className={shared.field}>
              <label htmlFor="filtro-local">Bairro ou cidade</label>
              <input
                id="filtro-local"
                className={shared.input}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex.: Pinheiros, São Paulo"
                maxLength={100}
              />
            </div>

            <div className={shared.field}>
              <label htmlFor="filtro-avaliacao">Avaliação mínima</label>
              <select
                id="filtro-avaliacao"
                className={shared.select}
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
              >
                <option value="">Qualquer avaliação</option>
                <option value="4">4,0 ou mais</option>
                <option value="4.5">4,5 ou mais</option>
                <option value="4.8">4,8 ou mais</option>
              </select>
            </div>

            <div className={shared.field}>
              <label htmlFor="filtro-ordenacao">Ordenar por</label>
              <select
                id="filtro-ordenacao"
                className={shared.select}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="recommended">Recomendados</option>
                <option value="rating">Melhor avaliação</option>
                <option value="name">Nome (A–Z)</option>
              </select>
            </div>

            <div className={shared.stack} style={{ gap: 10 }}>
              <label className={shared.row} style={{ gap: 8, cursor: 'pointer', minHeight: 44 }}>
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                />
                <span>Somente com horários disponíveis</span>
              </label>
              <button type="submit" className={shared.primaryBtn}>
                Aplicar filtros
              </button>
            </div>
          </div>
        </form>

        {initialError && (
          <p className={shared.alertError} role="alert">
            {initialError}
          </p>
        )}

        <p className={shared.muted} style={{ marginBottom: 16 }}>
          {initialProfessionals.length === 0
            ? 'Nenhum profissional encontrado com esses filtros.'
            : `${initialProfessionals.length} ${
                initialProfessionals.length === 1 ? 'profissional encontrado' : 'profissionais encontrados'
              }.`}
        </p>

        {initialProfessionals.length === 0 ? (
          <section className={shared.card}>
            <h2 style={{ marginTop: 0 }}>Nenhum resultado para esta busca</h2>
            <p className={shared.muted}>
              Tente ampliar o bairro ou limpar algum filtro para ver outros profissionais disponíveis.
            </p>
            <Link href="/profissionais" className={shared.secondaryBtn}>
              Ver todos os profissionais
            </Link>
          </section>
        ) : (
          <section className={shared.grid} aria-label="Lista de profissionais">
            {initialProfessionals.map((pro) => (
              <article key={pro.id} className={`${shared.card} ${shared.stack}`}>
                <div className={shared.row} style={{ justifyContent: 'space-between' }}>
                  <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{pro.name}</h2>
                  {pro.isDemo && (
                    <span className={`${shared.badge} ${shared.badgeDemo}`}>Demonstração</span>
                  )}
                </div>

                <p className={shared.muted} style={{ margin: 0 }}>
                  {pro.serviceRegion}
                </p>

                <div className={shared.row}>
                  {pro.categories.map((catId) => (
                    <span key={catId} className={shared.badge}>
                      {findCategoryById(catId)?.name ?? catId}
                    </span>
                  ))}
                </div>

                <p style={{ margin: 0, lineHeight: 1.5 }}>{pro.bio}</p>

                <div className={shared.stack} style={{ gap: 4, marginTop: 'auto' }}>
                  <span className={shared.muted}>
                    {pro.ratingAverage !== null
                      ? `Avaliação: ${pro.ratingAverage.toFixed(1)} (${pro.ratingCount} avaliações)`
                      : 'Sem avaliações ainda'}
                  </span>
                  <span className={shared.muted}>
                    {pro.availableSlotsCount > 0 && pro.nextSlotStartsAt
                      ? `${pro.availableSlotsCount} ${
                          pro.availableSlotsCount === 1 ? 'horário disponível' : 'horários disponíveis'
                        } · Próximo: ${formatBookingDateTimeBr(pro.nextSlotStartsAt)}`
                      : 'Sem horários publicados no momento'}
                  </span>
                </div>

                <Link href={`/profissionais/${pro.id}`} className={shared.primaryBtn}>
                  Ver perfil e horários
                </Link>
                {initialUser?.role === 'customer' && (
                  <FavoriteButton
                    professionalId={pro.id}
                    initialSaved={initialFavoriteIds.includes(pro.id)}
                  />
                )}
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
