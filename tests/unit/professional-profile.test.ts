import { describe, expect, it } from 'vitest';
import { validateProfessionalProfile } from '../../src/domain/professional-profile';

const validProfile = {
  name: '  Carla Nogueira ',
  bio: '  Limpeza residencial detalhada e organização.  ',
  serviceRegion: '  Pinheiros, São Paulo ',
  phoneWhatsapp: '(11) 99999-0101',
  categories: ['cleaning', 'repairs', 'cleaning'],
};

describe('validateProfessionalProfile', () => {
  it('trims fields, normalizes WhatsApp, and deduplicates categories', () => {
    expect(validateProfessionalProfile(validProfile)).toEqual({
      ok: true,
      value: {
        name: 'Carla Nogueira',
        bio: 'Limpeza residencial detalhada e organização.',
        serviceRegion: 'Pinheiros, São Paulo',
        phoneWhatsapp: '5511999990101',
        categories: ['cleaning', 'repairs'],
      },
    });
  });

  it('rejects invalid required fields, phone number, and category', () => {
    expect(validateProfessionalProfile({ ...validProfile, name: 'A' }).ok).toBe(false);
    expect(validateProfessionalProfile({ ...validProfile, bio: 'curta' }).ok).toBe(false);
    expect(validateProfessionalProfile({ ...validProfile, phoneWhatsapp: '123' }).ok).toBe(false);
    expect(
      validateProfessionalProfile({ ...validProfile, categories: ['unknown'] }).ok,
    ).toBe(false);
  });
});
