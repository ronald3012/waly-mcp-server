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
 * Create a new contact
 */
export declare function createContact(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Update an existing contact
 */
export declare function updateContact(client: CRMApiClient, args: unknown): Promise<any>;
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
            name?: undefined;
            email?: undefined;
            phoneNumber?: undefined;
            clientStatus?: undefined;
            labelIds?: undefined;
            customAttributes?: undefined;
            fieldValues?: undefined;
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
            name?: undefined;
            email?: undefined;
            phoneNumber?: undefined;
            clientStatus?: undefined;
            labelIds?: undefined;
            customAttributes?: undefined;
            fieldValues?: undefined;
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
            name: {
                type: string;
                description: string;
            };
            email: {
                type: string;
                description: string;
            };
            phoneNumber: {
                type: string;
                description: string;
            };
            clientStatus: {
                type: string;
                enum: string[];
                description: string;
                default: string;
            };
            labelIds: {
                type: string;
                items: {
                    type: string;
                };
                description: string;
            };
            customAttributes: {
                type: string;
                description: string;
            };
            fieldValues: {
                type: string;
                additionalProperties: {
                    type: string[];
                };
                description: string;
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
            name: {
                type: string;
                description: string;
            };
            email: {
                type: string;
                description: string;
            };
            phoneNumber: {
                type: string;
                description: string;
            };
            clientStatus: {
                type: string;
                enum: string[];
                description: string;
                default?: undefined;
            };
            labelIds: {
                type: string;
                items: {
                    type: string;
                };
                description: string;
            };
            customAttributes: {
                type: string;
                description: string;
            };
            fieldValues: {
                type: string;
                additionalProperties: {
                    type: string[];
                };
                description: string;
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
            name?: undefined;
            email?: undefined;
            phoneNumber?: undefined;
            clientStatus?: undefined;
            labelIds?: undefined;
            customAttributes?: undefined;
            fieldValues?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            search?: undefined;
            syncStatus?: undefined;
            contactId?: undefined;
            name?: undefined;
            email?: undefined;
            phoneNumber?: undefined;
            clientStatus?: undefined;
            labelIds?: undefined;
            customAttributes?: undefined;
            fieldValues?: undefined;
            query?: undefined;
        };
        required?: undefined;
    };
})[];
/**
 * Handle contact tool calls
 */
export declare function handleContactTool(toolName: string, args: unknown, client: CRMApiClient): Promise<any>;
//# sourceMappingURL=contacts.d.ts.map