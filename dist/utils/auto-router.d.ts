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
import { FieldDefinition } from './field-schema-cache.js';
export interface RouteResult {
    native: Record<string, any>;
    fieldValues: Record<string, any>;
    additionalInfo: Record<string, any>;
    invalidValues: Array<{
        key: string;
        value: any;
        reason: string;
        allowed?: string[];
        placeholder?: string | null;
    }>;
    missingRequired: Array<{
        key: string;
        name: string;
        type: string;
        placeholder?: string | null;
    }>;
    routedSummary: {
        native: string[];
        fieldValues: string[];
        additionalInfo: string[];
    };
}
/** Route a flat object for CONTACT writes. */
export declare function routeContactInput(data: Record<string, any> | undefined | null, definitions: FieldDefinition[], options?: {
    isCreate?: boolean;
}): RouteResult;
/** Route a flat object for DEAL writes (no additionalInfo bucket — leftovers become an error). */
export declare function routeDealInput(data: Record<string, any> | undefined | null, definitions: FieldDefinition[], options?: {
    isCreate?: boolean;
}): RouteResult;
/** Build a prescriptive error message from a routing failure. */
export declare function buildRoutingErrorMessage(routed: RouteResult): string | null;
//# sourceMappingURL=auto-router.d.ts.map