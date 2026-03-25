/**
 * Pipeline Management Tools
 *
 * Tools for managing sales pipelines in Waly CRM
 */
import { z } from 'zod';
import { validators, validateArgs } from '../utils/validators.js';
import { summarizePipeline, summarizePipelineForList, addResponseNote } from '../utils/response-formatter.js';
/**
 * List all pipelines for the organization
 * Returns only active pipelines with minimal information to reduce token consumption
 */
export async function listPipelines(client) {
    const response = await client.get('/pipelines');
    if (!response.success) {
        throw new Error(`Failed to list pipelines: ${response.error}`);
    }
    const allPipelines = response.data || [];
    // Filter only active pipelines
    const activePipelines = allPipelines.filter((p) => p.isActive === true);
    // Summarize each pipeline (remove unnecessary properties)
    const summarized = activePipelines.map(summarizePipelineForList);
    return addResponseNote({
        pipelines: summarized,
        count: summarized.length,
    }, 'Use get_pipeline_details(pipelineId) for complete pipeline information including stages and deals.');
}
/**
 * Get detailed information about a specific pipeline
 * Returns optimized summary to reduce token consumption
 */
export async function getPipelineDetails(client, args) {
    const schema = z.object({
        pipelineId: validators.pipelineId,
    });
    const { pipelineId } = validateArgs(schema, args);
    const response = await client.get(`/pipelines/${pipelineId}`);
    if (!response.success) {
        throw new Error(`Failed to get pipeline details: ${response.error}`);
    }
    // Optimize response: summarize pipeline and deals to reduce token usage
    const summarized = summarizePipeline(response.data);
    return addResponseNote(summarized, 'Use get_deal_details(dealId) for complete information about a specific deal');
}
/**
 * Create a new pipeline
 */
export async function createPipeline(client, args) {
    const schema = z.object({
        name: validators.pipelineName,
        description: z.string().optional(),
        color: validators.pipelineColor.default('#036658'),
        order: z.number().int().min(0).optional().default(0),
    });
    const data = validateArgs(schema, args);
    const response = await client.post('/pipelines', data);
    if (!response.success) {
        // Check for subscription limit error
        if (response.status === 402) {
            throw new Error(`Pipeline limit reached: ${response.error}`);
        }
        throw new Error(`Failed to create pipeline: ${response.error}`);
    }
    // Return summarized pipeline to reduce token usage
    return addResponseNote({
        success: true,
        pipeline: summarizePipelineForList(response.data),
        message: `Pipeline "${data.name}" created successfully`,
    }, 'Use get_pipeline_details(pipelineId) for complete pipeline information.');
}
/**
 * Update an existing pipeline
 */
export async function updatePipeline(client, args) {
    const schema = z.object({
        pipelineId: validators.pipelineId,
        name: validators.pipelineName.optional(),
        description: z.string().optional(),
        color: validators.pipelineColor,
        order: z.number().int().min(0).optional(),
        isActive: z.boolean().optional(),
    });
    const { pipelineId, ...updateData } = validateArgs(schema, args);
    const response = await client.put(`/pipelines/${pipelineId}`, updateData);
    if (!response.success) {
        throw new Error(`Failed to update pipeline: ${response.error}`);
    }
    // Return summarized pipeline to reduce token usage
    return addResponseNote({
        success: true,
        pipeline: summarizePipelineForList(response.data),
        message: `Pipeline updated successfully`,
    }, 'Use get_pipeline_details(pipelineId) for complete pipeline information.');
}
/**
 * Delete a pipeline
 */
export async function deletePipeline(client, args) {
    const schema = z.object({
        pipelineId: validators.pipelineId,
    });
    const { pipelineId } = validateArgs(schema, args);
    const response = await client.delete(`/pipelines/${pipelineId}`);
    if (!response.success) {
        throw new Error(`Failed to delete pipeline: ${response.error}`);
    }
    return {
        success: true,
        message: `Pipeline deleted successfully`,
    };
}
/**
 * MCP Tool definitions for pipelines
 */
export const pipelineTools = [
    {
        name: 'list_pipelines',
        description: 'List all sales pipelines for the organization. Returns pipelines with their stages and deal counts.',
        inputSchema: {
            type: 'object',
            properties: {},
        },
    },
    {
        name: 'get_pipeline_details',
        description: 'Get detailed information about a specific pipeline including all stages and deals.',
        inputSchema: {
            type: 'object',
            properties: {
                pipelineId: {
                    type: 'string',
                    description: 'The ID of the pipeline to retrieve',
                },
            },
            required: ['pipelineId'],
        },
    },
    {
        name: 'create_pipeline',
        description: 'Create a new sales pipeline. Note: Subject to subscription limits.',
        inputSchema: {
            type: 'object',
            properties: {
                name: {
                    type: 'string',
                    description: 'Name of the pipeline',
                },
                description: {
                    type: 'string',
                    description: 'Optional description of the pipeline',
                },
                color: {
                    type: 'string',
                    description: 'Color for the pipeline (hex format, e.g., #036658)',
                    default: '#036658',
                },
                order: {
                    type: 'number',
                    description: 'Display order (0-based)',
                    default: 0,
                },
            },
            required: ['name'],
        },
    },
    {
        name: 'update_pipeline',
        description: 'Update an existing pipeline\'s information.',
        inputSchema: {
            type: 'object',
            properties: {
                pipelineId: {
                    type: 'string',
                    description: 'The ID of the pipeline to update',
                },
                name: {
                    type: 'string',
                    description: 'New name for the pipeline',
                },
                description: {
                    type: 'string',
                    description: 'New description',
                },
                color: {
                    type: 'string',
                    description: 'New color (hex format)',
                },
                order: {
                    type: 'number',
                    description: 'New display order',
                },
                isActive: {
                    type: 'boolean',
                    description: 'Whether the pipeline is active',
                },
            },
            required: ['pipelineId'],
        },
    },
    {
        name: 'delete_pipeline',
        description: 'Delete a pipeline. WARNING: This will also delete all stages and deals in the pipeline.',
        inputSchema: {
            type: 'object',
            properties: {
                pipelineId: {
                    type: 'string',
                    description: 'The ID of the pipeline to delete',
                },
            },
            required: ['pipelineId'],
        },
    },
];
/**
 * Handle pipeline tool calls
 */
export async function handlePipelineTool(toolName, args, client) {
    switch (toolName) {
        case 'list_pipelines':
            return await listPipelines(client);
        case 'get_pipeline_details':
            return await getPipelineDetails(client, args);
        case 'create_pipeline':
            return await createPipeline(client, args);
        case 'update_pipeline':
            return await updatePipeline(client, args);
        case 'delete_pipeline':
            return await deletePipeline(client, args);
        default:
            throw new Error(`Unknown pipeline tool: ${toolName}`);
    }
}
//# sourceMappingURL=pipelines.js.map