export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'refused'
  | 'expired'
  | 'cancelled'
  | 'completion_pending'
  | 'completed';

export const BOOKING_TIMEZONE = 'America/Sao_Paulo';
export const BOOKING_PENDING_EXPIRY_HOURS = 48;
export const MIN_SLOT_MINUTES = 30;
export const MAX_SLOT_MINUTES = 8 * 60;
export const MAX_BOOKING_NOTES_LENGTH = 300;

export interface TimeWindow {
  startsAt: Date;
  endsAt: Date;
}

export function validateSlotWindow(
  startsAtInput: string | Date,
  endsAtInput: string | Date,
  now: Date = new Date(),
): { ok: true; startsAt: Date; endsAt: Date } | { ok: false; error: string } {
  const startsAt = startsAtInput instanceof Date ? startsAtInput : new Date(startsAtInput);
  const endsAt = endsAtInput instanceof Date ? endsAtInput : new Date(endsAtInput);

  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
    return { ok: false, error: 'Informe datas e horários válidos.' };
  }
  if (startsAt.getTime() <= now.getTime()) {
    return { ok: false, error: 'O horário precisa estar no futuro.' };
  }
  const durationMinutes = (endsAt.getTime() - startsAt.getTime()) / 60_000;
  if (durationMinutes < MIN_SLOT_MINUTES) {
    return { ok: false, error: `A duração mínima é de ${MIN_SLOT_MINUTES} minutos.` };
  }
  if (durationMinutes > MAX_SLOT_MINUTES) {
    return { ok: false, error: 'A duração máxima é de 8 horas.' };
  }
  return { ok: true, startsAt, endsAt };
}

export function slotsOverlap(a: TimeWindow, b: TimeWindow): boolean {
  return a.startsAt.getTime() < b.endsAt.getTime() && b.startsAt.getTime() < a.endsAt.getTime();
}

export function isBookingExpired(
  createdAt: Date,
  slotStartsAt: Date,
  now: Date = new Date(),
): boolean {
  const expiryMs = createdAt.getTime() + BOOKING_PENDING_EXPIRY_HOURS * 60 * 60 * 1000;
  return now.getTime() > expiryMs || now.getTime() >= slotStartsAt.getTime();
}

export function canTransitionBookingStatus(from: BookingStatus, to: BookingStatus): boolean {
  if (from !== 'pending') {
    return false;
  }
  return to === 'confirmed' || to === 'refused' || to === 'expired';
}

export function formatBookingDateTimeBr(dateInput: string | Date): string {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const parts = new Intl.DateTimeFormat('pt-BR', {
    timeZone: BOOKING_TIMEZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';

  return `${get('day')}/${get('month')}/${get('year')} ${get('hour')}:${get('minute')}`;
}

export function validateBookingNotes(
  notes: string | undefined,
): { ok: true; value: string } | { ok: false; error: string } {
  const trimmed = (notes ?? '').trim();
  if (trimmed.length > MAX_BOOKING_NOTES_LENGTH) {
    return { ok: false, error: `Use até ${MAX_BOOKING_NOTES_LENGTH} caracteres na observação.` };
  }
  return { ok: true, value: trimmed };
}
