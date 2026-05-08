const TTL_MS = 5 * 60 * 1000;
const contactFieldsCache = new Map();
const pipelineFieldsCache = new Map();
function isFresh(entry) {
    return !!entry && Date.now() - entry.fetchedAt < TTL_MS;
}
function normalizeDefinitions(raw) {
    if (!Array.isArray(raw))
        return [];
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
export async function getContactFields(client) {
    const cacheKey = 'default';
    const cached = contactFieldsCache.get(cacheKey);
    if (isFresh(cached))
        return cached.value;
    const res = await client.get('/contact-fields').catch(() => null);
    const value = res?.success ? normalizeDefinitions(res.data) : [];
    contactFieldsCache.set(cacheKey, { value, fetchedAt: Date.now() });
    return value;
}
/** Get pipeline field definitions, using cache if fresh. */
export async function getPipelineFields(client, pipelineId) {
    const cached = pipelineFieldsCache.get(pipelineId);
    if (isFresh(cached))
        return cached.value;
    const res = await client.get(`/pipelines/${pipelineId}/fields`).catch(() => null);
    const value = res?.success ? normalizeDefinitions(res.data) : [];
    pipelineFieldsCache.set(pipelineId, { value, fetchedAt: Date.now() });
    return value;
}
/** Force-invalidate all cached schemas. Call after admin-level field edits. */
export function invalidateFieldCaches() {
    contactFieldsCache.clear();
    pipelineFieldsCache.clear();
}
/** Build a quick lookup map of key → definition. */
export function indexDefinitions(defs) {
    const m = new Map();
    for (const d of defs)
        m.set(d.key, d);
    return m;
}
//# sourceMappingURL=field-schema-cache.js.map