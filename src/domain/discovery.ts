import { findCategoryById } from './categories';

export const MAX_DISCOVERY_LIMIT = 24;
export const MAX_LOCATION_LENGTH = 100;
export type DiscoverySort = 'recommended' | 'rating' | 'name';

export interface DiscoveryFilters {
  categoryId?: string;
  location?: string;
  onlyAvailable: boolean;
  minRating?: number;
  sort: DiscoverySort;
  limit: number;
}

export function parseDiscoveryQuery(
  query: Record<string, string | undefined>,
): { ok: true; value: DiscoveryFilters } | { ok: false; error: string } {
  let categoryId: string | undefined;
  const rawCategory = query.category?.trim();
  if (rawCategory) {
    const found = findCategoryById(rawCategory);
    if (!found) {
      return { ok: false, error: 'Categoria inválida.' };
    }
    categoryId = found.id;
  }

  let location: string | undefined;
  const rawLocation = query.location?.trim();
  if (rawLocation) {
    if (rawLocation.length > MAX_LOCATION_LENGTH) {
      return { ok: false, error: `Use até ${MAX_LOCATION_LENGTH} caracteres para o local.` };
    }
    location = rawLocation;
  }

  const onlyAvailable = query.availability === 'available';

  const rawSort = query.sort?.trim() || 'recommended';
  if (rawSort !== 'recommended' && rawSort !== 'rating' && rawSort !== 'name') {
    return { ok: false, error: 'Ordenação inválida.' };
  }
  const sort: DiscoverySort = rawSort;

  let minRating: number | undefined;
  const rawRating = query.minRating?.trim();
  if (rawRating) {
    const parsed = Number(rawRating);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 5) {
      return { ok: false, error: 'A avaliação mínima precisa estar entre 1 e 5.' };
    }
    minRating = parsed;
  }

  let limit = MAX_DISCOVERY_LIMIT;
  const rawLimit = query.limit?.trim();
  if (rawLimit) {
    const parsedLimit = Number.parseInt(rawLimit, 10);
    if (Number.isFinite(parsedLimit) && parsedLimit > 0) {
      limit = Math.min(parsedLimit, MAX_DISCOVERY_LIMIT);
    }
  }

  return {
    ok: true,
    value: {
      categoryId,
      location,
      onlyAvailable,
      minRating,
      sort,
      limit,
    },
  };
}
