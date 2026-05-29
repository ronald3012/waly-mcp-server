/**
 * Contact/Client Management Tools
 *
 * Tools for managing contacts and clients in Waly CRM
 */
import { z } from 'zod';
import { validators, validateArgs } from '../utils/validators.js';
import { summarizeContact, summarizeContactForDetails, limitArray, addResponseNote } from '../utils/response-formatter.js';
import { getContactFields } from '../utils/field-schema-cache.js';
import { routeContactInput, buildRoutingErrorMessage } from '../utils/auto-router.js';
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
    // Fetch contact and field definitions in parallel. Schema goes through the
    // cache (5 min TTL) so we don't hit /contact-fields on every read.
    const [contactRes, fieldDefinitions] = await Promise.all([
        client.get(`/contacts/${contactId}`),
        getContactFields(client),
    ]);
    if (!contactRes.success) {
        throw new Error(`Failed to get contact details: ${contactRes.error}`);
    }
    return summarizeContactForDetails(contactRes.data, fieldDefinitions);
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
export async function createContact(client, args) {
    const schema = z.object({
        data: z.record(z.any()),
    });
    const { data } = validateArgs(schema, args);
    if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
        return {
            success: false,
            error: "Field 'name' is required and must be a non-empty string.",
        };
    }
    const definitions = await getContactFields(client);
    const routed = routeContactInput(data, definitions, { isCreate: true });
    const errMsg = buildRoutingErrorMessage(routed);
    if (errMsg) {
        return { success: false, error: errMsg };
    }
    // clientStatus default
    if (routed.native.clientStatus === undefined)
        routed.native.clientStatus = 'prospect';
    const payload = { ...routed.native };
    if (Object.keys(routed.fieldValues).length > 0)
        payload.fieldValues = routed.fieldValues;
    if (Object.keys(routed.additionalInfo).length > 0)
        payload.additionalInfo = routed.additionalInfo;
    const response = await client.post('/contacts', payload);
    if (!response.success) {
        return { success: false, error: `CRM API rejected create_contact: ${response.error}`, payload };
    }
    // Waly's POST /contacts returns { message, contact: { id, ... } } — the id is nested under `contact`.
    const newContactRecord = response.data?.contact ?? response.data;
    const newContactId = newContactRecord?.id;
    return {
        success: true,
        contactId: newContactId,
        contact: summarizeContact(newContactRecord),
        message: `Contact "${data.name}" created. Use contactId="${newContactId}" for create_deal and other follow-up calls.`,
        routedSummary: routed.routedSummary,
    };
}
/**
 * Update an existing contact.
 *
 * Accepts a flat `data` object. Same routing rules as create_contact. Send
 * `null` or empty string for any key to clear that value.
 */
export async function updateContact(client, args) {
    const schema = z.object({
        contactId: validators.contactId,
        data: z.record(z.any()),
    });
    const { contactId, data } = validateArgs(schema, args);
    const definitions = await getContactFields(client);
    const routed = routeContactInput(data, definitions, { isCreate: false });
    const errMsg = buildRoutingErrorMessage(routed);
    if (errMsg) {
        return { success: false, error: errMsg };
    }
    const payload = { ...routed.native };
    if (Object.keys(routed.fieldValues).length > 0)
        payload.fieldValues = routed.fieldValues;
    if (Object.keys(routed.additionalInfo).length > 0)
        payload.additionalInfo = routed.additionalInfo;
    if (Object.keys(payload).length === 0) {
        return { success: false, error: 'No fields to update — `data` was empty.' };
    }
    const response = await client.put(`/contacts/${contactId}`, payload);
    if (!response.success) {
        return { success: false, error: `CRM API rejected update_contact: ${response.error}`, payload };
    }
    return {
        success: true,
        contact: summarizeContact(response.data),
        message: 'Contact updated successfully',
        routedSummary: routed.routedSummary,
        next_steps: ['Call get_contact_details(contactId) to verify the updated state.'],
    };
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
        description: 'Get detailed information about a specific contact, including all associated deals and the full schema of custom fields. ' +
            'The response\'s `customFields` lists EVERY custom field defined for contacts (filled or empty, value=null when not set), ' +
            'and `missingRequiredFields` lists the required ones with empty values. ' +
            'Use this to answer "what info is missing on contact X" — the schema is embedded in the response.',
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
        description: 'Create a new contact in the CRM. Pass a single flat `data` object with any field — native (name, email, phoneNumber, clientStatus, labelIds) or custom (any key configured in the workspace, e.g. vehiculo, origen_lead, cumpleanos). ' +
            'The MCP fetches the contact-field schema and routes each key automatically: native fields go to the top level, custom-field keys go to `fieldValues`, and leftover keys go to `additionalInfo` (free-form). ' +
            'Required custom fields missing from `data` are surfaced as a clear error before hitting the API. ' +
            'Example: {"data": {"name": "Acme SA", "email": "info@acme.do", "vehiculo": "Honda CRB 2016", "empresa": "RAR WASH"}}',
        inputSchema: {
            type: 'object',
            properties: {
                data: {
                    type: 'object',
                    description: 'Flat object with all fields you want to set. Mix native and custom keys freely. ' +
                        'Native: name (required), email, phoneNumber, clientStatus (prospect|client|inactive, default prospect), labelIds. ' +
                        'Custom keys: any field configured in the workspace — call get_contact_details on an existing contact or check missingRequiredFields in errors to see what\'s available.',
                    additionalProperties: true,
                },
            },
            required: ['data'],
        },
    },
    {
        name: 'update_contact',
        description: 'Update an existing contact. Pass a flat `data` object — only include the keys you want to change. ' +
            'Same routing as create_contact: native keys go to the top level, defined custom-field keys go to `fieldValues`, leftover keys go to `additionalInfo`. ' +
            'Send "" or null on a key to clear that value. Keys you don\'t include are left untouched. ' +
            '⚠ `contactId` MUST be the CUID returned by register_lead, search_contacts or get_contact_details (a string like "cmpqk0y900ddlu01mmmc18jq"). ' +
            'NEVER pass an email address or a name as contactId — those are NOT IDs and will fail silently. ' +
            'Example: {"contactId": "cmpqk0y900ddlu01mmmc18jq", "data": {"estado_civil": "casada", "profesion_u_oficio": "contadora"}}',
        inputSchema: {
            type: 'object',
            properties: {
                contactId: {
                    type: 'string',
                    description: 'The CUID of the contact (e.g. "cmpqk0y900ddlu01mmmc18jq"). NEVER an email — emails are not contact IDs.',
                },
                data: {
                    type: 'object',
                    description: 'Flat object with the fields to change. Mix native and custom keys freely; the MCP routes each one to the right place automatically.',
                    additionalProperties: true,
                },
            },
            required: ['contactId', 'data'],
        },
    },
    {
        name: 'search_contacts',
        description: '(CRM) Search contacts in the Waly CRM by name, email, or phone number. ' +
            'NOTE: this is the CRM search. AIDA also has a native local-only contact book — that\'s a different tool. When you need CRM data (deals, custom fields, full company info), always use this one.',
        inputSchema: {
            type: 'object',
            properties: {
                query: {
                    type: 'string',
                    description: 'Search query string (matches name, email, or phone)',
                },
            },
            required: ['query'],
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