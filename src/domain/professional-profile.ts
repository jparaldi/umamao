import { findCategoryById } from './categories';
import { normalizePhone } from './whatsapp';

export interface ValidatedProfessionalProfile {
  name: string;
  bio: string;
  serviceRegion: string;
  phoneWhatsapp: string;
  categories: string[];
}

export function validateProfessionalProfile(
  input: Record<string, unknown>,
):
  | { ok: true; value: ValidatedProfessionalProfile }
  | { ok: false; error: string } {
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const bio = typeof input.bio === 'string' ? input.bio.trim() : '';
  const serviceRegion =
    typeof input.serviceRegion === 'string' ? input.serviceRegion.trim() : '';
  const rawPhone = typeof input.phoneWhatsapp === 'string' ? input.phoneWhatsapp.trim() : '';
  const rawCategories = Array.isArray(input.categories) ? input.categories : [];

  if (name.length < 2 || name.length > 80) {
    return { ok: false, error: 'Informe seu nome completo (entre 2 e 80 caracteres).' };
  }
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

  const categories = Array.from(
    new Set(rawCategories.filter((item): item is string => typeof item === 'string')),
  );
  if (categories.length === 0) {
    return { ok: false, error: 'Selecione ao menos uma categoria de serviço.' };
  }

  const normalizedCategories: string[] = [];
  for (const id of categories) {
    const category = findCategoryById(id);
    if (!category) {
      return { ok: false, error: 'Uma ou mais categorias selecionadas são inválidas.' };
    }
    normalizedCategories.push(category.id);
  }

  return {
    ok: true,
    value: { name, bio, serviceRegion, phoneWhatsapp, categories: normalizedCategories },
  };
}
