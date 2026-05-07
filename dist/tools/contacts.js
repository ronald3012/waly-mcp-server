/**
 * Contact/Client Management Tools
 *
 * Tools for managing contacts and clients in Waly CRM
 */
import { z } from 'zod';
import { validators, validateArgs } from '../utils/validators.js';
import { summarizeContact, summarizeContactForDetails, limitArray, addResponseNote } from '../utils/response-formatter.js';
/**
 * List contacts with optional filters
 * Returns summarized contacts to reduce token consumption
 */
export async function listContacts(client, args = {}) {
    const schema = z.object({
        search: validators.search,
        syncStatus: z.string().optional(), // pending, synced, failed
        limit: z.number().int().min(1).max(100).optional().default(20), // Limit results
    });
    const filters = validateArgs(schema, args);
    // Build query params
    const params = {};
    if (filters.search)
        params.search = filters.search;
    if (filters.syncStatus)
        params.syncStatus = filters.syncStatus;
    const response = await client.get('/contacts', params);
    if (!response.success) {
        throw new Error(`Failed to list contacts: ${response.error}`);
    }
    const allContacts = response.data?.contacts || [];
    const limit = filters.limit || 20;
    const limitedContacts = limitArray(allContacts, limit);
    // Summarize each contact to reduce token usage
    const summarizedContacts = limitedContacts.map(summarizeContact);
    return addResponseNote({
        contacts: summarizedContacts,
        count: allContacts.length,
        returned: summarizedContacts.length,
        hasMore: allContacts.length > limit,
        filters,
    }, allContacts.length > limit
        ? `Showing first ${limit} of ${allContacts.length} contacts. Use get_contact_details(contactId) for complete information.`
        : 'Use get_contact_details(contactId) for complete information about a specific contact.');
}
/**
 * Get detailed information about a specific contact
 */
export async function getContactDetails(client, args) {
    const schema = z.object({
        contactId: validators.contactId,
    });
    const { contactId } = validateArgs(schema, args);
    const response = await client.get(`/contacts/${contactId}`);
    if (!response.success) {
        throw new Error(`Failed to get contact details: ${response.error}`);
    }
    return summarizeContactForDetails(response.data);
}
/**
 * List the custom field definitions configured for contacts at the organization level (read-only).
 */
export async function listContactFields(client) {
    const response = await client.get('/contact-fields');
    if (!response.success) {
        throw new Error(`Failed to list contact fields: ${response.error}`);
    }
    const fields = (response.data || []).map((f) => ({
        key: f.key,
        name: f.name,
        type: f.type,
        options: f.options ?? null,
        placeholder: f.placeholder ?? null,
        required: !!f.required,
        order: f.order,
    }));
    return {
        success: true,
        fields,
        note: 'Use the `key` of each field as the property name in `fieldValues` when calling create_contact or update_contact. ' +
            'For type=select, the value must match one of the strings in `options`. For boolean, use true/false. For date, use ISO 8601 (YYYY-MM-DD).',
    };
}
/**
 * Create a new contact
 */
export async function createContact(client, args) {
    const schema = z.object({
        name: validators.contactName,
        email: validators.contactEmail,
        phoneNumber: validators.contactPhone,
        clientStatus: validators.contactStatus.default('prospect'),
        labelIds: validators.labelIds,
        customAttributes: z.record(z.any()).optional(),
        // Predefined custom field values keyed by the field's technical key.
        // Get available fields with list_contact_fields() before populating.
        fieldValues: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])).optional(),
    });
    const data = validateArgs(schema, args);
    const response = await client.post('/contacts', data);
    if (!response.success) {
        throw new Error(`Failed to create contact: ${response.error}`);
    }
    // Return summarized contact to reduce token usage
    return addResponseNote({
        success: true,
        contact: summarizeContact(response.data),
        message: `Contact "${data.name}" created successfully`,
    }, 'Use get_contact_details(contactId) for complete contact information.');
}
/**
 * Update an existing contact
 */
export async function updateContact(client, args) {
    const schema = z.object({
        contactId: validators.contactId,
        name: validators.contactName.optional(),
        email: validators.contactEmail,
        phoneNumber: validators.contactPhone,
        clientStatus: validators.contactStatus,
        labelIds: validators.labelIds,
        customAttributes: z.record(z.any()).optional(),
        // Predefined custom field values to update. Send "" or null to clear an existing value.
        fieldValues: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])).optional(),
    });
    const { contactId, ...updateData } = validateArgs(schema, args);
    const response = await client.put(`/contacts/${contactId}`, updateData);
    if (!response.success) {
        throw new Error(`Failed to update contact: ${response.error}`);
    }
    // Return summarized contact to reduce token usage
    return addResponseNote({
        success: true,
        contact: summarizeContact(response.data),
        message: `Contact updated successfully`,
    }, 'Use get_contact_details(contactId) for complete contact information.');
}
/**
 * Search contacts (advanced search)
 * Returns summarized contacts to reduce token consumption
 */
export async function searchContacts(client, args) {
    const schema = z.object({
        query: z.string().min(1, 'Search query is required'),
        limit: z.number().int().min(1).max(100).optional().default(20),
    });
    const { query, limit: limitValue } = validateArgs(schema, args);
    const response = await client.get('/contacts', { search: query });
    if (!response.success) {
        throw new Error(`Failed to search contacts: ${response.error}`);
    }
    const allContacts = response.data?.contacts || [];
    const limit = limitValue || 20;
    const limitedContacts = limitArray(allContacts, limit);
    // Summarize each contact to reduce token usage
    const summarizedContacts = limitedContacts.map(summarizeContact);
    return addResponseNote({
        contacts: summarizedContacts,
        count: allContacts.length,
        returned: summarizedContacts.length,
        hasMore: allContacts.length > limit,
        query,
    }, allContacts.length > limit
        ? `Showing first ${limit} of ${allContacts.length} contacts matching "${query}". Use get_contact_details(contactId) for complete information.`
        : 'Use get_contact_details(contactId) for complete information about a specific contact.');
}
/**
 * MCP Tool definitions for contacts
 */
export const contactTools = [
    {
        name: 'list_contacts',
        description: 'List all contacts/clients for the organization with optional filters.',
        inputSchema: {
            type: 'object',
            properties: {
                search: {
                    type: 'string',
                    description: 'Search in name, email, and phone number',
                },
                syncStatus: {
                    type: 'string',
                    enum: ['pending', 'synced', 'failed'],
                    description: 'Filter by sync status with external systems',
                },
            },
        },
    },
    {
        name: 'get_contact_details',
        description: 'Get detailed information about a specific contact including all associated deals and conversations.',
        inputSchema: {
            type: 'object',
            properties: {
                contactId: {
                    type: 'string',
                    description: 'The ID of the contact to retrieve',
                },
            },
            required: ['contactId'],
        },
    },
    {
        name: 'create_contact',
        description: 'Create a new contact/client in the CRM.',
        inputSchema: {
            type: 'object',
            properties: {
                name: {
                    type: 'string',
                    description: 'Full name of the contact',
                },
                email: {
                    type: 'string',
                    description: 'Email address',
                },
                phoneNumber: {
                    type: 'string',
                    description: 'Phone number',
                },
                clientStatus: {
                    type: 'string',
                    enum: ['prospect', 'client', 'inactive'],
                    description: 'Client status',
                    default: 'prospect',
                },
                labelIds: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Array of label IDs to attach',
                },
                customAttributes: {
                    type: 'object',
                    description: 'Custom attributes as key-value pairs (e.g. {"esposa": "Juana", "CEO": "Pedro García", "instagram": "@empresa"})',
                },
                fieldValues: {
                    type: 'object',
                    additionalProperties: { type: ['string', 'number', 'boolean', 'null'] },
                    description: 'Predefined custom field values for this contact, keyed by the field\'s technical key (e.g. {"origen_lead":"Referido","cumpleanos":"1990-05-12"}). ' +
                        'Call list_contact_fields() first to know which keys are available and their types. ' +
                        'Required fields will block creation if omitted.',
                },
            },
            required: ['name'],
        },
    },
    {
        name: 'update_contact',
        description: 'Update an existing contact\'s information.',
        inputSchema: {
            type: 'object',
            properties: {
                contactId: {
                    type: 'string',
                    description: 'The ID of the contact to update',
                },
                name: {
                    type: 'string',
                    description: 'New name',
                },
                email: {
                    type: 'string',
                    description: 'New email',
                },
                phoneNumber: {
                    type: 'string',
                    description: 'New phone number',
                },
                clientStatus: {
                    type: 'string',
                    enum: ['prospect', 'client', 'inactive'],
                    description: 'New client status',
                },
                labelIds: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Update labels',
                },
                customAttributes: {
                    type: 'object',
                    description: 'Custom attributes as key-value pairs (e.g. {"esposa": "Juana", "CEO": "Pedro García", "instagram": "@empresa"})',
                },
                fieldValues: {
                    type: 'object',
                    additionalProperties: { type: ['string', 'number', 'boolean', 'null'] },
                    description: 'Predefined custom field values to update, keyed by the field\'s technical key. Send "" or null to clear an existing value. ' +
                        'Only the keys you include are touched — others are left as-is.',
                },
            },
            required: ['contactId'],
        },
    },
    {
        name: 'search_contacts',
        description: 'Search for contacts by name, email, or phone number.',
        inputSchema: {
            type: 'object',
            properties: {
                query: {
                    type: 'string',
                    description: 'Search query string',
                },
            },
            required: ['query'],
        },
    },
    {
        name: 'list_contact_fields',
        description: 'List the custom field definitions configured for contacts at the organization level (read-only). ' +
            'Use this BEFORE create_contact/update_contact to know which keys are available, their types ' +
            '(text/textarea/number/currency/select/date/boolean) and which are required. ' +
            'The returned `key` is what you use in the `fieldValues` parameter.',
        inputSchema: {
            type: 'object',
            properties: {},
        },
    },
];
/**
 * Handle contact tool calls
 */
export async function handleContactTool(toolName, args, client) {
    switch (toolName) {
        case 'list_contacts':
            return await listContacts(client, args);
        case 'get_contact_details':
            return await getContactDetails(client, args);
        case 'create_contact':
            return await createContact(client, args);
        case 'update_contact':
            return await updateContact(client, args);
        case 'list_contact_fields':
            return await listContactFields(client);
        case 'search_contacts':
            return await searchContacts(client, args);
        default:
            throw new Error(`Unknown contact tool: ${toolName}`);
    }
}
//# sourceMappingURL=contacts.js.map