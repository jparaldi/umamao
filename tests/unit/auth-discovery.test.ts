import { describe, expect, it } from 'vitest';
import { validateLoginInput, validateRegisterInput } from '../../src/domain/auth';
import { MAX_DISCOVERY_LIMIT, parseDiscoveryQuery } from '../../src/domain/discovery';

describe('domain/auth', () => {
  it('validates customer registration and normalizes email', () => {
    const res = validateRegisterInput({
      name: '  Maria Silva  ',
      email: '  Maria@Example.COM ',
      password: 'password123',
      role: 'customer',
    });
    expect(res).toEqual({
      ok: true,
      value: {
        name: 'Maria Silva',
        email: 'maria@example.com',
        password: 'password123',
        role: 'customer',
      },
    });
  });

  it('requires professional profile fields when role is professional', () => {
    const missing = validateRegisterInput({
      name: 'Carlos',
      email: 'carlos@example.com',
      password: 'password123',
      role: 'professional',
    });
    expect(missing.ok).toBe(false);

    const valid = validateRegisterInput({
      name: 'Carlos Souza',
      email: 'carlos@example.com',
      password: 'password123',
      role: 'professional',
      bio: 'Eletricista residencial com 8 anos de experiência.',
      serviceRegion: 'Pinheiros, São Paulo',
      phoneWhatsapp: '(11) 98765-4321',
      categories: ['electrical', 'repairs'],
    });
    expect(valid.ok).toBe(true);
    if (valid.ok && valid.value.role === 'professional') {
      expect(valid.value.phoneWhatsapp).toBe('5511987654321');
      expect(valid.value.categories).toEqual(['electrical', 'repairs']);
    }
  });

  it('rejects short passwords, invalid emails, and unknown categories', () => {
    expect(
      validateRegisterInput({ name: 'A', email: 'a@b.com', password: 'password123', role: 'customer' }).ok,
    ).toBe(false);
    expect(
      validateRegisterInput({ name: 'Ana', email: 'not-an-email', password: 'password123', role: 'customer' }).ok,
    ).toBe(false);
    expect(
      validateRegisterInput({ name: 'Ana', email: 'ana@b.com', password: 'short', role: 'customer' }).ok,
    ).toBe(false);
    expect(
      validateRegisterInput({
        name: 'Ana',
        email: 'ana@b.com',
        password: 'password123',
        role: 'professional',
        bio: 'Experiente',
        serviceRegion: 'Centro',
        phoneWhatsapp: '11999998888',
        categories: ['unknown'],
      }).ok,
    ).toBe(false);
  });

  it('validates login input', () => {
    expect(validateLoginInput({ email: ' USER@Ex.com ', password: 'secret' })).toEqual({
      ok: true,
      value: { email: 'user@ex.com', password: 'secret' },
    });
    expect(validateLoginInput({ email: '', password: '' }).ok).toBe(false);
  });
});

describe('domain/discovery', () => {
  it('parses valid filters and enforces bounded limit', () => {
    expect(MAX_DISCOVERY_LIMIT).toBe(24);
    const parsed = parseDiscoveryQuery({
      category: 'cleaning',
      location: '  Pinheiros ',
      availability: 'available',
      minRating: '4.5',
      sort: 'rating',
      limit: '999',
    });
    expect(parsed).toEqual({
      ok: true,
      value: {
        categoryId: 'cleaning',
        location: 'Pinheiros',
        onlyAvailable: true,
        minRating: 4.5,
        sort: 'rating',
        limit: 24,
      },
    });
  });

  it('rejects invalid category, rating out of range, or oversized location', () => {
    expect(parseDiscoveryQuery({ category: 'inexistente' }).ok).toBe(false);
    expect(parseDiscoveryQuery({ minRating: '6' }).ok).toBe(false);
    expect(parseDiscoveryQuery({ location: 'x'.repeat(101) }).ok).toBe(false);
    expect(parseDiscoveryQuery({ sort: 'unknown' }).ok).toBe(false);
  });

  it('uses the existing recommendation order by default', () => {
    expect(parseDiscoveryQuery({})).toMatchObject({
      ok: true,
      value: { sort: 'recommended' },
    });
  });
});
