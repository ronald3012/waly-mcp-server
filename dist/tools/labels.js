/**
 * Label Management Tools
 *
 * Tools for managing labels (tags) in Waly CRM.
 * Labels can be of type "deal" or "contact" and are used to categorize
 * and filter deals and contacts.
 */
import { z } from 'zod';
import { validators, validateArgs } from '../utils/validators.js';
import { addResponseNote } from '../utils/response-formatter.js';
/**
 * List labels with optional type filter
 */
export async function listLabels(client, args = {}) {
    const schema = z.object({
        type: validators.labelType.optional(),
    });
    const filters = validateArgs(schema, args);
    // Build query params
    const params = {};
    if (filters.type)
        params.type = filters.type;
    const response = await client.get('/labels', params);
    if (!response.success) {
        throw new Error(`Failed to list labels: ${response.error}`);
    }
    const labels = response.data || [];
    return addResponseNote({
        labels,
        count: labels.length,
        filters,
    }, 'Labels listed successfully. Use update_deal or update_contact with labelIds parameter to assign labels.');
}
/**
 * Create a new label
 */
export async function createLabel(client, args) {
    const schema = z.object({
        name: validators.labelName,
        color: validators.labelColor,
        type: validators.labelType,
    });
    const data = validateArgs(schema, args);
    const response = await client.post('/labels', data);
    if (!response.success) {
        throw new Error(`Failed to create label: ${response.error}`);
    }
    return addResponseNote({
        success: true,
        label: response.data,
        message: `Label "${data.name}" created successfully`,
    }, `Label created for ${data.type}s. Use update_${data.type} with labelIds to assign this label.`);
}
/**
 * Update an existing label
 */
export async function updateLabel(client, args) {
    const schema = z.object({
        labelId: validators.labelId,
        name: validators.labelName.optional(),
        color: validators.labelColor.optional(),
    });
    const { labelId, ...updateData } = validateArgs(schema, args);
    const response = await client.put(`/labels/${labelId}`, updateData);
    if (!response.success) {
        throw new Error(`Failed to update label: ${response.error}`);
    }
    return {
        success: true,
        label: response.data,
        message: 'Label updated successfully',
    };
}
/**
 * Delete a label
 */
export async function deleteLabel(client, args) {
    const schema = z.object({
        labelId: validators.labelId,
    });
    const { labelId } = validateArgs(schema, args);
    const response = await client.delete(`/labels/${labelId}`);
    if (!response.success) {
        throw new Error(`Failed to delete label: ${response.error}`);
    }
    return {
        success: true,
        message: response.data?.message || 'Label deleted successfully',
    };
}
/**
 * MCP Tool definitions for labels
 */
export const labelTools = [
    {
        name: 'list_labels',
        description: 'List all labels in the organization. Can filter by type (deal or contact). Labels are used to categorize and filter deals and contacts.',
        inputSchema: {
            type: 'object',
            properties: {
                type: {
                    type: 'string',
                    enum: ['deal', 'contact'],
                    description: 'Filter by label type. If not specified, returns all labels.',
                },
            },
        },
    },
    {
        name: 'create_label',
        description: 'Create a new label. Labels of type "deal" can only be assigned to deals, and labels of type "contact" can only be assigned to contacts. Requires owner or admin role.',
        inputSchema: {
            type: 'object',
            properties: {
                name: {
                    type: 'string',
                    description: 'Label name (max 50 characters)',
                },
                color: {
                    type: 'string',
                    description: 'Color in hex format (e.g., #FF0000, #6366f1)',
                },
                type: {
                    type: 'string',
                    enum: ['deal', 'contact'],
                    description: 'Label type - determines if the label can be used for deals or contacts',
                },
            },
            required: ['name', 'color', 'type'],
        },
    },
    {
        name: 'update_label',
        description: 'Update an existing label. Can change name and color. Note: type cannot be changed if the label is in use.',
        inputSchema: {
            type: 'object',
            properties: {
                labelId: {
                    type: 'string',
                    description: 'The ID of the label to update',
                },
                name: {
                    type: 'string',
                    description: 'New label name (max 50 characters)',
                },
                color: {
                    type: 'string',
                    description: 'New color in hex format',
                },
            },
            required: ['labelId'],
        },
    },
    {
        name: 'delete_label',
        description: 'Delete a label permanently. Cannot delete if the label is in use by any deals or contacts.',
        inputSchema: {
            type: 'object',
            properties: {
                labelId: {
                    type: 'string',
                    description: 'The ID of the label to delete',
                },
            },
            required: ['labelId'],
        },
    },
];
/**
 * Handle label tool calls
 */
export async function handleLabelTool(toolName, args, client) {
    switch (toolName) {
        case 'list_labels':
            return await listLabels(client, args);
        case 'create_label':
            return await createLabel(client, args);
        case 'update_label':
            return await updateLabel(client, args);
        case 'delete_label':
            return await deleteLabel(client, args);
        default:
            throw new Error(`Unknown label tool: ${toolName}`);
    }
}
//# sourceMappingURL=labels.js.map