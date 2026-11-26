import { describe, expect, it } from 'vitest';
import { validateCustomServiceRequest } from '../../src/domain/custom-service-request';

describe('validateCustomServiceRequest', () => {
  it('trims title and details', () => {
    expect(
      validateCustomServiceRequest({ title: '  Instalação de ventilador ', details: '  Preciso instalar dois ventiladores de teto.  ' }),
    ).toEqual({
      ok: true,
      value: {
        title: 'Instalação de ventilador',
        details: 'Preciso instalar dois ventiladores de teto.',
      },
    });
  });

  it('rejects short or oversized text and non-string values', () => {
    expect(validateCustomServiceRequest({ title: 'Oi', details: 'Descrição válida e comprida.' }).ok).toBe(false);
    expect(validateCustomServiceRequest({ title: 'Serviço de elétrica', details: 'curta' }).ok).toBe(false);
    expect(
      validateCustomServiceRequest({
        title: 'S'.repeat(101),
        details: 'Descrição válida e comprida.',
      }).ok,
    ).toBe(false);
    expect(validateCustomServiceRequest({ title: 10, details: null }).ok).toBe(false);
  });
});
