'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formatBookingDateTimeBr } from '../../domain/booking';
import { findCategoryById } from '../../domain/categories';
import type { PublicProfessionalSummary } from '../../server/services/discoveryService';
import type { HeaderUser } from '../layout/SiteHeader';
import { SiteHeader } from '../layout/SiteHeader';
import { FavoriteButton } from './FavoriteButton';
import shared from '../shared/page.module.css';

export function FavoritesView({
  user,
  initialFavorites,
}: {
  user: HeaderUser;
  initialFavorites: PublicProfessionalSummary[];
}) {
  const [favorites, setFavorites] = useState(initialFavorites);

  return (
    <div className={shared.shell}>
      <SiteHeader initialUser={user} />
      <main id="conteudo" tabIndex={-1}>
        <div className={shared.pageHeader}>
          <h1>Meus favoritos</h1>
          <p className={shared.subtitle}>
            Profissionais que você salvou para consultar novamente.
          </p>
        </div>

        {favorites.length === 0 ? (
          <section className={`${shared.card} ${shared.stack}`}>
            <h2 style={{ margin: 0 }}>Você ainda não salvou profissionais</h2>
            <p className={shared.muted} style={{ margin: 0 }}>
              Na busca, salve os profissionais que deseja encontrar com facilidade depois.
            </p>
            <div>
              <Link href="/profissionais" className={shared.primaryBtn}>
                Buscar profissionais
              </Link>
            </div>
          </section>
        ) : (
          <section className={shared.grid} aria-label="Profissionais favoritos">
            {favorites.map((professional) => (
              <article key={professional.id} className={`${shared.card} ${shared.stack}`}>
                <div className={shared.row} style={{ justifyContent: 'space-between' }}>
                  <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{professional.name}</h2>
                  {professional.isDemo && (
                    <span className={`${shared.badge} ${shared.badgeDemo}`}>Demonstração</span>
                  )}
                </div>
                <p className={shared.muted} style={{ margin: 0 }}>
                  {professional.serviceRegion}
                </p>
                <div className={shared.row}>
                  {professional.categories.map((categoryId) => (
                    <span key={categoryId} className={shared.badge}>
                      {findCategoryById(categoryId)?.name ?? categoryId}
                    </span>
                  ))}
                </div>
                <p style={{ margin: 0, lineHeight: 1.5 }}>{professional.bio}</p>
                <div className={shared.stack} style={{ gap: 4, marginTop: 'auto' }}>
                  <span className={shared.muted}>
                    {professional.ratingAverage !== null
                      ? `Avaliação: ${professional.ratingAverage.toFixed(1)} (${professional.ratingCount} avaliações)`
                      : 'Sem avaliações ainda'}
                  </span>
                  <span className={shared.muted}>
                    {professional.availableSlotsCount > 0 && professional.nextSlotStartsAt
                      ? `${professional.availableSlotsCount} ${
                          professional.availableSlotsCount === 1
                            ? 'horário disponível'
                            : 'horários disponíveis'
                        } · Próximo: ${formatBookingDateTimeBr(professional.nextSlotStartsAt)}`
                      : 'Sem horários publicados no momento'}
                  </span>
                </div>
                <Link
                  href={`/profissionais/${professional.id}`}
                  className={shared.primaryBtn}
                >
                  Ver perfil e horários
                </Link>
                <FavoriteButton
                  professionalId={professional.id}
                  initialSaved
                  onChange={(saved) => {
                    if (!saved) {
                      setFavorites((current) =>
                        current.filter((item) => item.id !== professional.id),
                      );
                    }
                  }}
                />
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
