import { describe, expect, it } from 'vitest';
import {
  INITIAL_CATEGORIES,
  buildWhatsAppBookingUrl,
  findCategoryById,
  normalizePhone,
} from '../../src/domain/whatsapp';

describe('WhatsApp & Categories Domain', () => {
  it('should expose all 7 initial service categories with Google icons', () => {
    expect(INITIAL_CATEGORIES).toHaveLength(7);
    expect(findCategoryById('electrical')?.icon).toBe('electrical_services');
  });

  it('should find category ignoring case and surrounding spaces', () => {
    const category = findCategoryById('  PLUMBING ');
    expect(category?.name).toBe('Serviços hidráulicos (encanador)');
  });

  it('should return undefined when category id does not exist', () => {
    expect(findCategoryById('unknown')).toBeUndefined();
  });

  it('should prepend country code 55 when phone has only area code and number', () => {
    expect(normalizePhone('(31) 98888-7777')).toBe('5531988887777');
  });

  it('should keep existing country code when phone already starts with 55', () => {
    expect(normalizePhone('+55 31 98888-7777')).toBe('5531988887777');
  });

  it('should throw error when phone number has invalid length', () => {
    expect(() => normalizePhone('12345')).toThrow('Telefone inválido');
  });

  it('rejects a full-length international number outside the supported Brazilian format', () => {
    expect(() => normalizePhone('441234567890')).toThrow('Telefone inválido');
  });

  it('should build pre-filled WhatsApp URL when booking is confirmed', () => {
    const url = buildWhatsAppBookingUrl({
      professionalPhone: '(31) 99999-1111',
      professionalName: 'Carlos',
      serviceName: 'Serviços elétricos',
      scheduledDate: '2026-11-20 14:00',
      status: 'confirmed',
    });

    expect(url).toContain('https://wa.me/5531999991111?text=');
    expect(decodeURIComponent(url)).toContain(
      'Olá, Carlos! Meu agendamento de Serviços elétricos para 2026-11-20 14:00 foi confirmado pelo Umamao.'
    );
  });

  it('should block WhatsApp URL generation when booking is not confirmed', () => {
    expect(() =>
      buildWhatsAppBookingUrl({
        professionalPhone: '31999991111',
        professionalName: 'Carlos',
        serviceName: 'Pintura',
        scheduledDate: '2026-11-20 14:00',
        status: 'pending',
      })
    ).toThrow('O link do WhatsApp só está disponível após a confirmação do agendamento');
  });

  it('should reject empty service name or scheduled date', () => {
    expect(() =>
      buildWhatsAppBookingUrl({
        professionalPhone: '31999991111',
        professionalName: 'Carlos',
        serviceName: '   ',
        scheduledDate: '2026-11-20 14:00',
        status: 'confirmed',
      })
    ).toThrow('Serviço e data são obrigatórios');
  });
});
