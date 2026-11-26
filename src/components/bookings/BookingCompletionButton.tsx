'use client';

import { useState } from 'react';
import type { BookingCompletion, BookingCompletionAction } from '../../domain/booking';
import shared from '../shared/page.module.css';

interface Props {
  bookingId: string;
  action: BookingCompletionAction;
  onSaved: (completion: BookingCompletion) => void;
}

export function BookingCompletionButton({ bookingId, action, onSaved }: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function save() {
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings/${bookingId}/completion`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = (await response.json()) as {
        booking?: BookingCompletion & { id: string };
        error?: string;
      };
      if (!response.ok && response.status < 500) {
        setError(`${data.error ?? 'A ação não foi registrada.'} Tente novamente.`);
        return;
      }
      const booking = data.booking;
      if (
        !response.ok || booking?.id !== bookingId || !booking.completionReportedAt ||
        (action === 'confirm' && !booking.completedAt)
      ) {
        throw new Error('Resultado da conclusão indisponível.');
      }
      onSaved({
        completionReportedAt: booking.completionReportedAt,
        completedAt: booking.completedAt,
      });
    } catch {
      setError('Não foi possível verificar o resultado. Atualize a página ou tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={shared.stack}>
      {error && <p className={shared.alertError} role="alert">{error}</p>}
      <div>
        <button className={shared.primaryBtn} type="button" disabled={saving} onClick={save}>
          {action === 'report' ? 'Informar que o serviço foi realizado' : 'Confirmar que o serviço foi realizado'}
        </button>
      </div>
    </div>
  );
}
