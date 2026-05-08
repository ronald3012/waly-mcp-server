/**
 * Field schema cache.
 *
 * The CRM's custom-field definitions change infrequently but every contact/deal
 * write needs them to route flat input keys to the correct payload property
 * (`fieldValues` for predefined keys, `additionalInfo` for ad-hoc on contacts).
 *
 * This cache fetches once per process and refreshes after a TTL, so writes don't
 * round-trip the field-definitions endpoint on every call.
 */
import type { CRMApiClient } from './api-client.js';

export interface FieldDefinition {
  key: string;
  name: string;
  type: string;
  options: string[] | null;
  required: boolean;
  order?: number;
  placeholder?: string | null;
}

interface CacheEntry<T> {
  value: T;
  fetchedAt: number;
}

const TTL_MS = 5 * 60 * 1000;

const contactFieldsCache = new Map<string, CacheEntry<FieldDefinition[]>>();
const pipelineFieldsCache = new Map<string, CacheEntry<FieldDefinition[]>>();

function isFresh(entry: CacheEntry<unknown> | undefined): boolean {
  return !!entry && Date.now() - entry.fetchedAt < TTL_MS;
}

function normalizeDefinitions(raw: any): FieldDefinition[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((f) => f && typeof f.key === 'string')
    .map((f) => ({
      key: f.key,
      name: f.name ?? f.key,
      type: f.type ?? 'text',
      options: Array.isArray(f.options) ? f.options : null,
      required: !!f.required,
      order: f.order,
      placeholder: f.placeholder ?? null,
    }));
}

/** Get contact field definitions, using cache if fresh. */
export async function getContactFields(client: CRMApiClient): Promise<FieldDefinition[]> {
  const cacheKey = 'default';
  const cached = contactFieldsCache.get(cacheKey);
  if (isFresh(cached)) return cached!.value;

  const res = await client.get('/contact-fields').catch(() => null);
  const value = res?.success ? normalizeDefinitions(res.data) : [];
  contactFieldsCache.set(cacheKey, { value, fetchedAt: Date.now() });
  return value;
}

/** Get pipeline field definitions, using cache if fresh. */
export async function getPipelineFields(
  client: CRMApiClient,
  pipelineId: string,
): Promise<FieldDefinition[]> {
  const cached = pipelineFieldsCache.get(pipelineId);
  if (isFresh(cached)) return cached!.value;

  const res = await client.get(`/pipelines/${pipelineId}/fields`).catch(() => null);
  const value = res?.success ? normalizeDefinitions(res.data) : [];
  pipelineFieldsCache.set(pipelineId, { value, fetchedAt: Date.now() });
  return value;
}

/** Force-invalidate all cached schemas. Call after admin-level field edits. */
export function invalidateFieldCaches(): void {
  contactFieldsCache.clear();
  pipelineFieldsCache.clear();
}

/** Build a quick lookup map of key → definition. */
export function indexDefinitions(defs: FieldDefinition[]): Map<string, FieldDefinition> {
  const m = new Map<string, FieldDefinition>();
  for (const d of defs) m.set(d.key, d);
  return m;
}
