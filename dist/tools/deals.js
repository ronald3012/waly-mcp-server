/**
 * Deal Management Tools
 *
 * Tools for managing deals (opportunities) in Waly CRM
 */
import { z } from 'zod';
import { validators, validateArgs } from '../utils/validators.js';
import { summarizeDeal, summarizeDealForDetails, limitArray, addResponseNote } from '../utils/response-formatter.js';
/**
 * List deals with optional filters
 * Returns summarized deals to reduce token consumption
 */
export async function listDeals(client, args = {}) {
    const schema = z.object({
        pipelineId: validators.pipelineId, // Required to avoid overload
        stageId: validators.stageId.optional(),
        labelId: validators.optionalId,
        assignedToId: validators.assignedToId,
        priority: validators.dealPriorities,
        search: validators.search,
        limit: z.number().int().min(1).max(100).optional().default(20), // Limit results
    });
    const filters = validateArgs(schema, args);
    // Build query params
    const params = {};
    if (filters.pipelineId)
        params.pipelineId = filters.pipelineId;
    if (filters.stageId)
        params.stageId = filters.stageId;
    if (filters.labelId)
        params.labelId = filters.labelId;
    if (filters.assignedToId)
        params.assignedToId = filters.assignedToId;
    if (filters.priority)
        params.priority = filters.priority;
    if (filters.search)
        params.search = filters.search;
    const response = await client.get('/deals', params);
    if (!response.success) {
        throw new Error(`Failed to list deals: ${response.error}`);
    }
    const allDeals = response.data || [];
    const limit = filters.limit || 20;
    const limitedDeals = limitArray(allDeals, limit);
    // Summarize each deal to reduce token usage
    const summarizedDeals = limitedDeals.map(summarizeDeal);
    return addResponseNote({
        deals: summarizedDeals,
        count: allDeals.length,
        returned: summarizedDeals.length,
        hasMore: allDeals.length > limit,
        filters: filters,
    }, allDeals.length > limit
        ? `Showing first ${limit} of ${allDeals.length} deals. Use get_deal_details(dealId) for complete information.`
        : 'Use get_deal_details(dealId) for complete information about a specific deal.');
}
/**
 * Get detailed information about a specific deal
 */
export async function getDealDetails(client, args) {
    const schema = z.object({
        dealId: validators.dealId,
    });
    const { dealId } = validateArgs(schema, args);
    const response = await client.get(`/deals/${dealId}`);
    if (!response.success) {
        throw new Error(`Failed to get deal details: ${response.error}`);
    }
    // Summarize deal to reduce token usage while keeping essential details
    return summarizeDealForDetails(response.data);
}
/**
 * Create a new deal
 */
export async function createDeal(client, args) {
    const schema = z.object({
        title: validators.dealTitle,
        description: z.string().optional(),
        value: validators.dealValue.default(0),
        currency: validators.dealCurrency.default('USD'),
        priority: validators.dealPriority.default('medium'),
        pipelineId: validators.pipelineId,
        stageId: validators.stageId,
        contactId: validators.contactId.optional(),
        assignedToId: validators.assignedToId,
        labelIds: validators.labelIds,
        expectedCloseAt: validators.dateString,
    });
    const data = validateArgs(schema, args);
    const response = await client.post('/deals', data);
    if (!response.success) {
        // Check for subscription limit error
        if (response.status === 402) {
            throw new Error(`Deal limit reached: ${response.error}`);
        }
        throw new Error(`Failed to create deal: ${response.error}`);
    }
    // Return summarized deal to reduce token usage
    return addResponseNote({
        success: true,
        deal: summarizeDeal(response.data),
        message: `Deal "${data.title}" created successfully`,
    }, 'Use get_deal_details(dealId) for complete deal information.');
}
/**
 * Update an existing deal
 */
export async function updateDeal(client, args) {
    const schema = z.object({
        dealId: validators.dealId,
        title: validators.dealTitle.optional(),
        description: z.string().optional(),
        value: validators.dealValue,
        currency: validators.dealCurrency,
        priority: validators.dealPriority,
        status: validators.dealStatus,
        stageId: validators.stageId.optional(),
        contactId: validators.contactId.optional(),
        assignedToId: validators.assignedToId,
        labelIds: validators.labelIds,
        expectedCloseAt: validators.dateString,
        closedAt: validators.dateString,
    });
    const { dealId, ...updateData } = validateArgs(schema, args);
    const response = await client.put(`/deals/${dealId}`, updateData);
    if (!response.success) {
        throw new Error(`Failed to update deal: ${response.error}`);
    }
    // Return summarized deal to reduce token usage
    return addResponseNote({
        success: true,
        deal: summarizeDeal(response.data),
        message: `Deal updated successfully`,
    }, 'Use get_deal_details(dealId) for complete deal information.');
}
/**
 * Move a deal to a different stage
 */
export async function moveDealToStage(client, args) {
    const schema = z.object({
        dealId: validators.dealId,
        stageId: validators.stageId,
    });
    const { dealId, stageId } = validateArgs(schema, args);
    const response = await client.put(`/deals/${dealId}`, { stageId });
    if (!response.success) {
        throw new Error(`Failed to move deal: ${response.error}`);
    }
    // Return summarized deal to reduce token usage
    return addResponseNote({
        success: true,
        deal: summarizeDeal(response.data),
        message: `Deal moved to new stage successfully`,
    }, 'Use get_deal_details(dealId) for complete deal information.');
}
/**
 * Delete a deal
 */
export async function deleteDeal(client, args) {
    const schema = z.object({
        dealId: validators.dealId,
    });
    const { dealId } = validateArgs(schema, args);
    const response = await client.delete(`/deals/${dealId}`);
    if (!response.success) {
        throw new Error(`Failed to delete deal: ${response.error}`);
    }
    return {
        success: true,
        message: `Deal deleted successfully`,
    };
}
/**
 * Get activity timeline for a deal
 */
export async function getDealActivities(client, args) {
    const schema = z.object({
        dealId: validators.dealId,
    });
    const { dealId } = validateArgs(schema, args);
    // Get full deal details which includes activities
    const response = await client.get(`/deals/${dealId}`);
    if (!response.success) {
        throw new Error(`Failed to get deal activities: ${response.error}`);
    }
    return {
        activities: response.data?.activities || [],
        count: response.data?.activities?.length || 0,
    };
}
/**
 * MCP Tool definitions for deals
 */
export const dealTools = [
    {
        name: 'list_deals',
        description: 'List deals for a specific pipeline with optional filters. Can filter by stage, label, assignee, priority, and search text.',
        inputSchema: {
            type: 'object',
            properties: {
                pipelineId: {
                    type: 'string',
                    description: 'Pipeline ID (required to avoid overload)',
                },
                stageId: {
                    type: 'string',
                    description: 'Filter by stage ID',
                },
                labelId: {
                    type: 'string',
                    description: 'Filter by label ID',
                },
                assignedToId: {
                    type: 'string',
                    description: 'Filter by assigned user ID (use "unassigned" for unassigned deals)',
                },
                priority: {
                    type: 'string',
                    description: 'Filter by priority (comma-separated: low,medium,high)',
                },
                search: {
                    type: 'string',
                    description: 'Search in deal title and description',
                },
            },
            required: ['pipelineId'],
        },
    },
    {
        name: 'get_deal_details',
        description: 'Get complete details about a specific deal including activities, notes, documents, and contact information.',
        inputSchema: {
            type: 'object',
            properties: {
                dealId: {
                    type: 'string',
                    description: 'The ID of the deal to retrieve',
                },
            },
            required: ['dealId'],
        },
    },
    {
        name: 'create_deal',
        description: 'Create a new deal in a pipeline. Note: Subject to subscription limits.',
        inputSchema: {
            type: 'object',
            properties: {
                title: {
                    type: 'string',
                    description: 'Title of the deal',
                },
                description: {
                    type: 'string',
                    description: 'Optional description',
                },
                value: {
                    type: 'number',
                    description: 'Deal value/amount',
                    default: 0,
                },
                currency: {
                    type: 'string',
                    description: 'Currency code (USD, EUR, etc.)',
                    default: 'USD',
                },
                priority: {
                    type: 'string',
                    enum: ['low', 'medium', 'high'],
                    description: 'Deal priority',
                    default: 'medium',
                },
                pipelineId: {
                    type: 'string',
                    description: 'ID of the pipeline',
                },
                stageId: {
                    type: 'string',
                    description: 'ID of the initial stage',
                },
                contactId: {
                    type: 'string',
                    description: 'Optional contact/client ID to associate',
                },
                assignedToId: {
                    type: 'string',
                    description: 'Optional user ID to assign the deal to',
                },
                labelIds: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Array of label IDs to attach',
                },
                expectedCloseAt: {
                    type: 'string',
                    description: 'Expected close date (ISO format)',
                },
            },
            required: ['title', 'pipelineId', 'stageId'],
        },
    },
    {
        name: 'update_deal',
        description: 'Update an existing deal. Can update any field including stage, status, assignee, etc.',
        inputSchema: {
            type: 'object',
            properties: {
                dealId: {
                    type: 'string',
                    description: 'The ID of the deal to update',
                },
                title: {
                    type: 'string',
                    description: 'New title',
                },
                description: {
                    type: 'string',
                    description: 'New description',
                },
                value: {
                    type: 'number',
                    description: 'New value',
                },
                currency: {
                    type: 'string',
                    description: 'New currency',
                },
                priority: {
                    type: 'string',
                    enum: ['low', 'medium', 'high'],
                    description: 'New priority',
                },
                status: {
                    type: 'string',
                    enum: ['active', 'won', 'lost'],
                    description: 'Deal status',
                },
                stageId: {
                    type: 'string',
                    description: 'Move to this stage',
                },
                contactId: {
                    type: 'string',
                    description: 'Associate with this contact',
                },
                assignedToId: {
                    type: 'string',
                    description: 'Assign to this user',
                },
                labelIds: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Update labels',
                },
                expectedCloseAt: {
                    type: 'string',
                    description: 'Expected close date',
                },
                closedAt: {
                    type: 'string',
                    description: 'Actual close date',
                },
            },
            required: ['dealId'],
        },
    },
    {
        name: 'move_deal_to_stage',
        description: 'Move a deal to a different stage. Creates an activity record automatically.',
        inputSchema: {
            type: 'object',
            properties: {
                dealId: {
                    type: 'string',
                    description: 'The ID of the deal to move',
                },
                stageId: {
                    type: 'string',
                    description: 'The ID of the destination stage',
                },
            },
            required: ['dealId', 'stageId'],
        },
    },
    {
        name: 'delete_deal',
        description: 'Delete a deal. WARNING: This will also delete all activities, notes, and documents.',
        inputSchema: {
            type: 'object',
            properties: {
                dealId: {
                    type: 'string',
                    description: 'The ID of the deal to delete',
                },
            },
            required: ['dealId'],
        },
    },
    {
        name: 'get_deal_activities',
        description: 'Get the activity timeline for a deal (stage changes, updates, etc.)',
        inputSchema: {
            type: 'object',
            properties: {
                dealId: {
                    type: 'string',
                    description: 'The ID of the deal',
                },
            },
            required: ['dealId'],
        },
    },
];
/**
 * Handle deal tool calls
 */
export async function handleDealTool(toolName, args, client) {
    switch (toolName) {
        case 'list_deals':
            return await listDeals(client, args);
        case 'get_deal_details':
            return await getDealDetails(client, args);
        case 'create_deal':
            return await createDeal(client, args);
        case 'update_deal':
            return await updateDeal(client, args);
        case 'move_deal_to_stage':
            return await moveDealToStage(client, args);
        case 'delete_deal':
            return await deleteDeal(client, args);
        case 'get_deal_activities':
            return await getDealActivities(client, args);
        default:
            throw new Error(`Unknown deal tool: ${toolName}`);
    }
}
//# sourceMappingURL=deals.js.map