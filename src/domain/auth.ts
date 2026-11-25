import { findCategoryById } from './categories';
import { normalizePhone } from './whatsapp';

export type UserRole = 'customer' | 'professional';

export type ValidatedRegisterInput =
  | { name: string; email: string; password: string; role: 'customer' }
  | {
      name: string;
      email: string;
      password: string;
      role: 'professional';
      bio: string;
      serviceRegion: string;
      phoneWhatsapp: string;
      categories: string[];
    };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function validateRegisterInput(
  input: Record<string, unknown>,
): { ok: true; value: ValidatedRegisterInput } | { ok: false; error: string } {
  const name = asTrimmedString(input.name);
  const email = asTrimmedString(input.email).toLowerCase();
  const password = typeof input.password === 'string' ? input.password : '';
  const role = input.role;

  if (name.length < 2 || name.length > 80) {
    return { ok: false, error: 'Informe seu nome completo (entre 2 e 80 caracteres).' };
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 120) {
    return { ok: false, error: 'Informe um e-mail válido.' };
  }
  if (password.length < 8 || password.length > 128) {
    return { ok: false, error: 'A senha precisa ter entre 8 e 128 caracteres.' };
  }
  if (role !== 'customer' && role !== 'professional') {
    return { ok: false, error: 'Escolha o tipo de conta: cliente ou profissional.' };
  }

  if (role === 'customer') {
    return { ok: true, value: { name, email, password, role: 'customer' } };
  }

  const bio = asTrimmedString(input.bio);
  const serviceRegion = asTrimmedString(input.serviceRegion);
  const rawPhone = asTrimmedString(input.phoneWhatsapp);
  const rawCategories = Array.isArray(input.categories) ? input.categories : [];

  if (bio.length < 10 || bio.length > 500) {
    return { ok: false, error: 'Descreva seu trabalho (entre 10 e 500 caracteres).' };
  }
  if (serviceRegion.length < 2 || serviceRegion.length > 100) {
    return { ok: false, error: 'Informe a região de atendimento (até 100 caracteres).' };
  }

  let phoneWhatsapp: string;
  try {
    phoneWhatsapp = normalizePhone(rawPhone);
  } catch {
    return { ok: false, error: 'Informe um WhatsApp válido com DDD.' };
  }

  const uniqueCategories = Array.from(
    new Set(rawCategories.filter((item): item is string => typeof item === 'string')),
  );
  if (uniqueCategories.length === 0) {
    return { ok: false, error: 'Selecione ao menos uma categoria de serviço.' };
  }
  const normalizedCategories: string[] = [];
  for (const catId of uniqueCategories) {
    const found = findCategoryById(catId);
    if (!found) {
      return { ok: false, error: 'Uma ou mais categorias selecionadas são inválidas.' };
    }
    normalizedCategories.push(found.id);
  }

  return {
    ok: true,
    value: {
      name,
      email,
      password,
      role: 'professional',
      bio,
      serviceRegion,
      phoneWhatsapp,
      categories: normalizedCategories,
    },
  };
}

export function validateLoginInput(
  input: Record<string, unknown>,
): { ok: true; value: { email: string; password: string } } | { ok: false; error: string } {
  const email = asTrimmedString(input.email).toLowerCase();
  const password = typeof input.password === 'string' ? input.password : '';

  if (!EMAIL_PATTERN.test(email) || password.length === 0) {
    return { ok: false, error: 'Informe e-mail e senha para entrar.' };
  }

  return { ok: true, value: { email, password } };
}
