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
/** Get contact field definitions, using cache if fresh. */
export declare function getContactFields(client: CRMApiClient): Promise<FieldDefinition[]>;
/** Get pipeline field definitions, using cache if fresh. */
export declare function getPipelineFields(client: CRMApiClient, pipelineId: string): Promise<FieldDefinition[]>;
/** Force-invalidate all cached schemas. Call after admin-level field edits. */
export declare function invalidateFieldCaches(): void;
/** Build a quick lookup map of key → definition. */
export declare function indexDefinitions(defs: FieldDefinition[]): Map<string, FieldDefinition>;
//# sourceMappingURL=field-schema-cache.d.ts.map