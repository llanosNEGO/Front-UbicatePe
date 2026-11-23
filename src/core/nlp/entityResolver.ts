import { CampusDataFixture, Ubicacion } from '../graph/types';

export interface ResolveCandidate {
  ubicacion: Ubicacion;
  score: number;
  matchType: 'exact_code' | 'exact_name' | 'alias' | 'partial';
}

export interface EntityResolutionResult {
  status: 'FOUND' | 'AMBIGUOUS' | 'NOT_FOUND';
  ubicacion_resuelta?: Ubicacion;
  candidatos: ResolveCandidate[];
  queryNormalizada: string;
}

/**
 * Normalizes user text: lowercase, remove diacritics/accents, trim, remove non-alphanumeric symbols
 */
export function normalizeText(text: string): string {
  if (!text) return '';
  // Guard against massive inputs / injection spam
  const truncated = text.slice(0, 100);
  return truncated
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics
    .replace(/[^a-z0-9\s-]/g, ' ')   // keep only letters, numbers, hyphens and spaces
    .replace(/\s+/g, ' ')            // collapse multiple spaces
    .trim();
}

/**
 * Resolves user query against campus locations, codes, and aliases.
 */
export function resolveLocationQuery(
  data: CampusDataFixture,
  rawQuery: string
): EntityResolutionResult {
  const query = normalizeText(rawQuery);
  if (!query) {
    return { status: 'NOT_FOUND', candidatos: [], queryNormalizada: '' };
  }

  const candidatesMap = new Map<string, ResolveCandidate>();

  for (const ubicacion of data.ubicaciones) {
    const normCode = normalizeText(ubicacion.codigo);
    const normName = normalizeText(ubicacion.nombre);

    // 1. Exact match on code (e.g. "a-204" or "a204")
    if (normCode === query || normCode.replace('-', '') === query.replace('-', '')) {
      candidatesMap.set(ubicacion.id, {
        ubicacion,
        score: 1.0,
        matchType: 'exact_code',
      });
      continue;
    }

    // 2. Exact match on name
    if (normName === query) {
      candidatesMap.set(ubicacion.id, {
        ubicacion,
        score: 0.95,
        matchType: 'exact_name',
      });
      continue;
    }

    // 3. Partial contains match
    if (normName.includes(query) || normCode.includes(query)) {
      candidatesMap.set(ubicacion.id, {
        ubicacion,
        score: 0.75,
        matchType: 'partial',
      });
    }
  }

  // 4. Alias match (e.g. "lab 4", "biblioteca", "bano")
  for (const alias of data.alias) {
    const normAlias = normalizeText(alias.termino);
    if (normAlias === query || normAlias.includes(query) || query.includes(normAlias)) {
      const u = data.ubicaciones.find((item) => item.id === alias.ubicacion_id);
      if (u) {
        const existing = candidatesMap.get(u.id);
        const score = normAlias === query ? 0.9 : 0.7;
        if (!existing || existing.score < score) {
          candidatesMap.set(u.id, {
            ubicacion: u,
            score,
            matchType: 'alias',
          });
        }
      }
    }
  }

  const candidates = Array.from(candidatesMap.values()).sort((a, b) => b.score - a.score);

  if (candidates.length === 0) {
    return {
      status: 'NOT_FOUND',
      candidatos: [],
      queryNormalizada: query,
    };
  }

  // If there's an unambiguous clear winner (e.g. 1 candidate, or highest score >= 0.9 with distance > 0.2 from 2nd)
  if (candidates.length === 1 || (candidates[0].score >= 0.9 && candidates[0].score - (candidates[1]?.score || 0) > 0.15)) {
    return {
      status: 'FOUND',
      ubicacion_resuelta: candidates[0].ubicacion,
      candidatos: candidates,
      queryNormalizada: query,
    };
  }

  // Multiple ambiguous candidates (e.g. user asked for "baño" and there's SSHH-1 and SSHH-2)
  return {
    status: 'AMBIGUOUS',
    candidatos: candidates,
    queryNormalizada: query,
  };
}
