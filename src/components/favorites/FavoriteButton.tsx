'use client';

import { useState } from 'react';
import shared from '../shared/page.module.css';

export function FavoriteButton({
  professionalId,
  initialSaved,
  onChange,
}: {
  professionalId: string;
  initialSaved: boolean;
  onChange?: (saved: boolean) => void;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggleFavorite() {
    setBusy(true);
    setError(null);
    const nextSaved = !saved;
    try {
      const response = await fetch(
        nextSaved ? '/api/favorites' : `/api/favorites/${professionalId}`,
        nextSaved
          ? {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ professionalId }),
            }
          : { method: 'DELETE' },
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? 'Não foi possível atualizar seus favoritos.');
        return;
      }
      setSaved(nextSaved);
      onChange?.(nextSaved);
    } catch {
      setError('Erro de conexão ao atualizar seus favoritos.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="umamao-favorite-control">
      <button
        type="button"
        className={shared.secondaryBtn}
        aria-pressed={saved}
        disabled={busy}
        onClick={toggleFavorite}
      >
        {busy
          ? 'Atualizando favoritos...'
          : saved
            ? 'Remover dos favoritos'
            : 'Salvar nos favoritos'}
      </button>
      {error && (
        <p className={shared.alertError} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
