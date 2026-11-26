import { describe, expect, it } from 'vitest';
import {
  BOOKING_PENDING_EXPIRY_HOURS,
  BOOKING_TIMEZONE,
  canTransitionBookingStatus,
  getBookingStage,
  canReportCompletion,
  formatBookingDateTimeBr,
  isBookingExpired,
  parseBookingPage,
  slotsOverlap,
  validateBookingNotes,
  validateSlotWindow,
} from '../../src/domain/booking';

describe('domain/booking', () => {
  const now = new Date('2026-11-25T15:00:00.000Z');

  it('uses America/Sao_Paulo timezone and 48h pending expiry policy', () => {
    expect(BOOKING_TIMEZONE).toBe('America/Sao_Paulo');
    expect(BOOKING_PENDING_EXPIRY_HOURS).toBe(48);
  });

  it('keeps only positive page numbers with safe query offsets', () => {
    expect(parseBookingPage('2')).toBe(2);
    for (const invalid of [undefined, ['2', '3'], '0', '-1', '1.5', '1e5', '99999999999999999']) {
      expect(parseBookingPage(invalid)).toBe(1);
    }
  });

  describe('validateSlotWindow', () => {
    it('accepts valid future slot between 30 minutes and 8 hours', () => {
      const result = validateSlotWindow(
        '2026-11-26T12:00:00.000Z',
        '2026-11-26T14:00:00.000Z',
        now,
      );
      expect(result.ok).toBe(true);
    });

    it('rejects invalid dates, past slots, too short, and too long windows', () => {
      expect(validateSlotWindow('invalid', '2026-11-26T14:00:00.000Z', now).ok).toBe(false);
      expect(validateSlotWindow('2026-11-25T14:00:00.000Z', '2026-11-25T16:00:00.000Z', now).ok).toBe(false);
      expect(validateSlotWindow('2026-11-26T12:00:00.000Z', '2026-11-26T12:00:00.000Z', now).ok).toBe(false);
      expect(validateSlotWindow('2026-11-26T12:00:00.000Z', '2026-11-26T12:15:00.000Z', now).ok).toBe(false);
      expect(validateSlotWindow('2026-11-26T12:00:00.000Z', '2026-11-26T21:00:00.000Z', now).ok).toBe(false);
    });
  });

  describe('slotsOverlap', () => {
    it('detects overlapping slots and permits adjacent back-to-back slots', () => {
      const a = { startsAt: new Date('2026-11-26T12:00:00Z'), endsAt: new Date('2026-11-26T14:00:00Z') };
      const adjacent = { startsAt: new Date('2026-11-26T14:00:00Z'), endsAt: new Date('2026-11-26T16:00:00Z') };
      const overlap = { startsAt: new Date('2026-11-26T13:30:00Z'), endsAt: new Date('2026-11-26T15:00:00Z') };

      expect(slotsOverlap(a, adjacent)).toBe(false);
      expect(slotsOverlap(a, overlap)).toBe(true);
      expect(slotsOverlap(overlap, a)).toBe(true);
    });
  });

  describe('isBookingExpired', () => {
    it('expires pending bookings after 48 hours or once slot starts', () => {
      const created = new Date('2026-11-25T15:00:00Z');
      const slot = new Date('2026-11-29T12:00:00Z');

      expect(isBookingExpired(created, slot, new Date('2026-11-26T15:00:00Z'))).toBe(false);
      expect(isBookingExpired(created, slot, new Date('2026-11-27T15:00:01Z'))).toBe(true);
      expect(isBookingExpired(created, new Date('2026-11-25T16:00:00Z'), new Date('2026-11-25T16:00:00Z'))).toBe(true);
    });
  });

  describe('canTransitionBookingStatus', () => {
    it('permits only pending to confirmed, refused, or expired', () => {
      expect(canTransitionBookingStatus('pending', 'confirmed')).toBe(true);
      expect(canTransitionBookingStatus('pending', 'refused')).toBe(true);
      expect(canTransitionBookingStatus('pending', 'expired')).toBe(true);
      expect(canTransitionBookingStatus('pending', 'pending')).toBe(false);
      expect(canTransitionBookingStatus('confirmed', 'refused')).toBe(false);
      expect(canTransitionBookingStatus('refused', 'confirmed')).toBe(false);
      expect(canTransitionBookingStatus('expired', 'confirmed')).toBe(false);
    });
  });

  it('derives all three stages without changing the stored acceptance status', () => {
    const booking = { status: 'confirmed' as const, completionReportedAt: null, completedAt: null };
    const reported = { ...booking, completionReportedAt: now.toISOString() };
    expect(getBookingStage(booking)).toBe('confirmed');
    expect(getBookingStage(reported)).toBe('awaiting_completion_confirmation');
    expect(getBookingStage({ ...reported, completedAt: now.toISOString() })).toBe('completed');
    for (const status of ['pending', 'refused', 'expired'] as const) {
      expect(getBookingStage({ ...booking, status })).toBe(status);
    }
  });

  it('allows a report only for an eligible booking at or after its end', () => {
    const booking = {
      status: 'confirmed' as const,
      endsAt: now.toISOString(),
      completionReportedAt: null,
      completedAt: null,
    };
    expect(canReportCompletion(booking, new Date(now.getTime() - 1))).toBe(false);
    expect(canReportCompletion(booking, now)).toBe(true);
    expect(canReportCompletion(booking, new Date(now.getTime() + 1))).toBe(true);
    expect(canReportCompletion({ ...booking, status: 'refused' }, now)).toBe(false);
    expect(canReportCompletion({ ...booking, completionReportedAt: now.toISOString() }, now)).toBe(false);
  });

  describe('formatBookingDateTimeBr & validateBookingNotes', () => {
    it('formats ISO date in America/Sao_Paulo', () => {
      expect(formatBookingDateTimeBr('2026-11-26T15:30:00.000Z')).toBe('26/11/2026 12:30');
    });

    it('trims notes and enforces 300-character limit', () => {
      expect(validateBookingNotes('  Trazer escada  ')).toEqual({ ok: true, value: 'Trazer escada' });
      expect(validateBookingNotes('a'.repeat(301)).ok).toBe(false);
    });
  });
});
