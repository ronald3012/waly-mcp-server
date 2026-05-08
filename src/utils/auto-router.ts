/**
 * Auto-router for flat field input.
 *
 * Lets MCP tools accept a single flat object like
 *   { vehiculo: "Honda", empresa: "RAR WASH", clientStatus: "client" }
 * and split it into the structured payload the CRM API expects:
 *   - native fields → top-level
 *   - keys matching a custom-field definition → fieldValues
 *   - leftover keys → additionalInfo (contacts only)
 *
 * The point: the LLM never has to decide which bucket a key belongs to.
 */
import { FieldDefinition, indexDefinitions } from './field-schema-cache.js';

const CONTACT_NATIVE_KEYS = new Set([
  'name', 'email', 'phoneNumber', 'clientStatus', 'labelIds', 'identifier', 'avatarUrl',
]);

const DEAL_NATIVE_KEYS = new Set([
  'title', 'description', 'value', 'currency', 'priority', 'status',
  'pipelineId', 'stageId', 'contactId', 'assignedToId', 'labelIds',
  'expectedCloseAt', 'closedAt',
]);

export interface RouteResult {
  native: Record<string, any>;          // top-level CRM fields
  fieldValues: Record<string, any>;     // matched custom-field keys
  additionalInfo: Record<string, any>;  // leftover free-form (contacts only)
  invalidValues: Array<{ key: string; value: any; reason: string; allowed?: string[]; placeholder?: string | null }>;
  missingRequired: Array<{ key: string; name: string; type: string; placeholder?: string | null }>;
  routedSummary: { native: string[]; fieldValues: string[]; additionalInfo: string[] };
}

/** Route a flat object for CONTACT writes. */
export function routeContactInput(
  data: Record<string, any> | undefined | null,
  definitions: FieldDefinition[],
  options: { isCreate?: boolean } = {},
): RouteResult {
  const result: RouteResult = {
    native: {},
    fieldValues: {},
    additionalInfo: {},
    invalidValues: [],
    missingRequired: [],
    routedSummary: { native: [], fieldValues: [], additionalInfo: [] },
  };

  if (!data || typeof data !== 'object') return result;

  const defIndex = indexDefinitions(definitions);

  for (const [key, value] of Object.entries(data)) {
    if (CONTACT_NATIVE_KEYS.has(key)) {
      result.native[key] = value;
      result.routedSummary.native.push(key);
      continue;
    }

    const def = defIndex.get(key);
    if (def) {
      const validation = validateAgainstDefinition(value, def);
      if (validation.ok) {
        result.fieldValues[key] = value;
        result.routedSummary.fieldValues.push(key);
      } else {
        result.invalidValues.push({ key, value, reason: validation.reason!, allowed: validation.allowed, placeholder: def.placeholder ?? null });
      }
      continue;
    }

    // Unknown key → ad-hoc additional info
    result.additionalInfo[key] = value;
    result.routedSummary.additionalInfo.push(key);
  }

  if (options.isCreate) {
    for (const def of definitions) {
      if (def.required && !(def.key in result.fieldValues)) {
        result.missingRequired.push({ key: def.key, name: def.name, type: def.type, placeholder: def.placeholder ?? null });
      }
    }
  }

  return result;
}

/** Route a flat object for DEAL writes (no additionalInfo bucket — leftovers become an error). */
export function routeDealInput(
  data: Record<string, any> | undefined | null,
  definitions: FieldDefinition[],
  options: { isCreate?: boolean } = {},
): RouteResult {
  const result: RouteResult = {
    native: {},
    fieldValues: {},
    additionalInfo: {}, // unused for deals
    invalidValues: [],
    missingRequired: [],
    routedSummary: { native: [], fieldValues: [], additionalInfo: [] },
  };

  if (!data || typeof data !== 'object') return result;

  const defIndex = indexDefinitions(definitions);

  for (const [key, value] of Object.entries(data)) {
    if (DEAL_NATIVE_KEYS.has(key)) {
      result.native[key] = value;
      result.routedSummary.native.push(key);
      continue;
    }

    const def = defIndex.get(key);
    if (def) {
      const validation = validateAgainstDefinition(value, def);
      if (validation.ok) {
        result.fieldValues[key] = value;
        result.routedSummary.fieldValues.push(key);
      } else {
        result.invalidValues.push({ key, value, reason: validation.reason!, allowed: validation.allowed, placeholder: def.placeholder ?? null });
      }
      continue;
    }

    // Unknown key on a deal: not supported by API, surface as invalid so the LLM gets a clear error
    result.invalidValues.push({
      key,
      value,
      reason: `'${key}' is not a native deal field nor a defined custom field for this pipeline. Deals do not support free-form additional info; only the predefined custom fields configured for the pipeline are accepted.`,
    });
  }

  if (options.isCreate) {
    for (const def of definitions) {
      if (def.required && !(def.key in result.fieldValues)) {
        result.missingRequired.push({ key: def.key, name: def.name, type: def.type, placeholder: def.placeholder ?? null });
      }
    }
  }

  return result;
}

/** Validate a value against a custom-field definition. */
function validateAgainstDefinition(
  value: any,
  def: FieldDefinition,
): { ok: boolean; reason?: string; allowed?: string[] } {
  if (value === null || value === undefined || value === '') {
    return { ok: true }; // explicit clear
  }

  switch (def.type) {
    case 'select':
      if (!Array.isArray(def.options) || def.options.length === 0) return { ok: true };
      if (typeof value === 'string' && def.options.includes(value)) return { ok: true };
      return {
        ok: false,
        reason: `Value '${value}' is not a valid option for '${def.key}' (type=select)`,
        allowed: def.options,
      };
    case 'number':
    case 'currency':
      if (typeof value === 'number') return { ok: true };
      if (typeof value === 'string' && !isNaN(Number(value))) return { ok: true };
      return { ok: false, reason: `Value for '${def.key}' must be a number, got ${typeof value}` };
    case 'boolean':
      if (typeof value === 'boolean') return { ok: true };
      if (value === 'true' || value === 'false') return { ok: true };
      return { ok: false, reason: `Value for '${def.key}' must be a boolean, got ${typeof value}` };
    case 'date':
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return { ok: true };
      return { ok: false, reason: `Value for '${def.key}' must be ISO date (YYYY-MM-DD), got '${value}'` };
    default:
      return { ok: true };
  }
}

/** Build a prescriptive error message from a routing failure. */
export function buildRoutingErrorMessage(routed: RouteResult): string | null {
  if (routed.invalidValues.length === 0 && routed.missingRequired.length === 0) return null;

  const parts: string[] = [];

  if (routed.invalidValues.length > 0) {
    parts.push('Invalid values:');
    for (const iv of routed.invalidValues) {
      let line = `  - ${iv.key}: ${iv.reason}`;
      if (iv.allowed && iv.allowed.length > 0) {
        line += ` Allowed: ${iv.allowed.map((o) => `'${o}'`).join(', ')}.`;
      }
      if (iv.placeholder) line += ` Hint (placeholder): ${iv.placeholder}`;
      parts.push(line);
    }
  }

  if (routed.missingRequired.length > 0) {
    parts.push('Required fields missing:');
    for (const m of routed.missingRequired) {
      let line = `  - ${m.key} (${m.name}, type=${m.type})`;
      if (m.placeholder) line += `  · Hint: ${m.placeholder}`;
      parts.push(line);
    }
  }

  parts.push('');
  parts.push('Fix the values above and retry. To inspect the schema, call get_contact_details (for contacts) or get_deal_details (for deals).');
  return parts.join('\n');
}
