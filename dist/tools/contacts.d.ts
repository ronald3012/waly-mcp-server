/**
 * Contact/Client Management Tools
 *
 * Tools for managing contacts and clients in Waly CRM
 */
import { CRMApiClient } from '../utils/api-client.js';
/**
 * List contacts with optional filters
 * Returns summarized contacts to reduce token consumption
 */
export declare function listContacts(client: CRMApiClient, args?: unknown): Promise<any>;
/**
 * Get detailed information about a specific contact
 */
export declare function getContactDetails(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * List the custom field definitions configured for contacts at the organization level (read-only).
 */
export declare function listContactFields(client: CRMApiClient): Promise<{
    success: boolean;
    fields: any;
    note: string;
}>;
/**
 * Create a new contact.
 *
 * Accepts a single flat `data` object: pass any field (native or custom) as a
 * top-level key. The MCP fetches the contact-field schema and routes each key
 * automatically to the right place in the API payload:
 *   - native fields (name, email, phoneNumber, clientStatus, labelIds) → top-level
 *   - keys matching a defined custom field → fieldValues
 *   - leftover keys → additionalInfo (free-form, ad-hoc)
 *
 * Required fields missing or values that don't match a select option are
 * surfaced as a prescriptive error before hitting the API.
 */
export declare function createContact(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    error: string;
    payload?: undefined;
    contact?: undefined;
    message?: undefined;
    routedSummary?: undefined;
    next_steps?: undefined;
} | {
    success: boolean;
    error: string;
    payload: Record<string, any>;
    contact?: undefined;
    message?: undefined;
    routedSummary?: undefined;
    next_steps?: undefined;
} | {
    success: boolean;
    contact: any;
    message: string;
    routedSummary: {
        native: string[];
        fieldValues: string[];
        additionalInfo: string[];
    };
    next_steps: string[];
    error?: undefined;
    payload?: undefined;
}>;
/**
 * Update an existing contact.
 *
 * Accepts a flat `data` object. Same routing rules as create_contact. Send
 * `null` or empty string for any key to clear that value.
 */
export declare function updateContact(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    error: string;
    payload?: undefined;
    contact?: undefined;
    message?: undefined;
    routedSummary?: undefined;
    next_steps?: undefined;
} | {
    success: boolean;
    error: string;
    payload: Record<string, any>;
    contact?: undefined;
    message?: undefined;
    routedSummary?: undefined;
    next_steps?: undefined;
} | {
    success: boolean;
    contact: any;
    message: string;
    routedSummary: {
        native: string[];
        fieldValues: string[];
        additionalInfo: string[];
    };
    next_steps: string[];
    error?: undefined;
    payload?: undefined;
}>;
/**
 * Search contacts (advanced search)
 * Returns summarized contacts to reduce token consumption
 */
export declare function searchContacts(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * MCP Tool definitions for contacts
 */
export declare const contactTools: ({
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            search: {
                type: string;
                description: string;
            };
            syncStatus: {
                type: string;
                enum: string[];
                description: string;
            };
            contactId?: undefined;
            data?: undefined;
            query?: undefined;
        };
        required?: undefined;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            contactId: {
                type: string;
                description: string;
            };
            search?: undefined;
            syncStatus?: undefined;
            data?: undefined;
            query?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            data: {
                type: string;
                description: string;
                additionalProperties: boolean;
            };
            search?: undefined;
            syncStatus?: undefined;
            contactId?: undefined;
            query?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            contactId: {
                type: string;
                description: string;
            };
            data: {
                type: string;
                description: string;
                additionalProperties: boolean;
            };
            search?: undefined;
            syncStatus?: undefined;
            query?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            query: {
                type: string;
                description: string;
            };
            search?: undefined;
            syncStatus?: undefined;
            contactId?: undefined;
            data?: undefined;
        };
        required: string[];
    };
})[];
/**
 * Handle contact tool calls
 */
export declare function handleContactTool(toolName: string, args: unknown, client: CRMApiClient): Promise<any>;
//# sourceMappingURL=contacts.d.ts.map