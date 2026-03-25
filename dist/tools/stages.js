/**
 * Stage Management Tools
 *
 * Tools for managing pipeline stages (kanban columns) in Waly CRM
 */
import { z } from 'zod';
import { validators, validateArgs } from '../utils/validators.js';
import { summarizeStageForResponse, addResponseNote } from '../utils/response-formatter.js';
/**
 * List all stages for a pipeline
 */
export async function listStages(client, args) {
    const schema = z.object({
        pipelineId: validators.pipelineId,
    });
    const { pipelineId } = validateArgs(schema, args);
    // Get pipeline details which includes stages
    const response = await client.get(`/pipelines/${pipelineId}`);
    if (!response.success) {
        throw new Error(`Failed to list stages: ${response.error}`);
    }
    return {
        stages: response.data?.stages || [],
        count: response.data?.stages?.length || 0,
        pipelineId,
    };
}
/**
 * Create a new stage in a pipeline
 */
export async function createStage(client, args) {
    const schema = z.object({
        pipelineId: validators.pipelineId,
        name: validators.stageName,
        description: z.string().optional(),
        color: validators.stageColor.default('#036658'),
        order: validators.stageOrder,
    });
    const data = validateArgs(schema, args);
    const response = await client.post('/stages', data);
    if (!response.success) {
        throw new Error(`Failed to create stage: ${response.error}`);
    }
    // Return summarized stage to reduce token usage
    return addResponseNote({
        success: true,
        stage: summarizeStageForResponse(response.data),
        message: `Stage "${data.name}" created successfully`,
    }, 'Stage created successfully in the pipeline.');
}
/**
 * Update an existing stage
 */
export async function updateStage(client, args) {
    const schema = z.object({
        stageId: validators.stageId,
        name: validators.stageName.optional(),
        description: z.string().optional(),
        color: validators.stageColor,
        order: validators.stageOrder.optional(),
    });
    const { stageId, ...updateData } = validateArgs(schema, args);
    const response = await client.put(`/stages/${stageId}`, updateData);
    if (!response.success) {
        throw new Error(`Failed to update stage: ${response.error}`);
    }
    // Return summarized stage to reduce token usage
    return addResponseNote({
        success: true,
        stage: summarizeStageForResponse(response.data),
        message: `Stage updated successfully`,
    }, 'Stage updated successfully in the pipeline.');
}
/**
 * Delete a stage
 */
export async function deleteStage(client, args) {
    const schema = z.object({
        stageId: validators.stageId,
    });
    const { stageId } = validateArgs(schema, args);
    const response = await client.delete(`/stages/${stageId}`);
    if (!response.success) {
        throw new Error(`Failed to delete stage: ${response.error}`);
    }
    return {
        success: true,
        message: `Stage deleted successfully`,
    };
}
/**
 * MCP Tool definitions for stages
 */
export const stageTools = [
    {
        name: 'list_stages',
        description: 'List all stages (kanban columns) for a specific pipeline, ordered by their position.',
        inputSchema: {
            type: 'object',
            properties: {
                pipelineId: {
                    type: 'string',
                    description: 'The ID of the pipeline',
                },
            },
            required: ['pipelineId'],
        },
    },
    {
        name: 'create_stage',
        description: 'Create a new stage in a pipeline. Stages represent columns in the kanban board.',
        inputSchema: {
            type: 'object',
            properties: {
                pipelineId: {
                    type: 'string',
                    description: 'The ID of the pipeline',
                },
                name: {
                    type: 'string',
                    description: 'Name of the stage (e.g., "Lead", "Qualified", "Proposal")',
                },
                description: {
                    type: 'string',
                    description: 'Optional description of what this stage represents',
                },
                color: {
                    type: 'string',
                    description: 'Color for the stage (hex format, e.g., #036658)',
                    default: '#036658',
                },
                order: {
                    type: 'number',
                    description: 'Position in the pipeline (0-based, 0 is first)',
                },
            },
            required: ['pipelineId', 'name', 'order'],
        },
    },
    {
        name: 'update_stage',
        description: 'Update an existing stage\'s properties.',
        inputSchema: {
            type: 'object',
            properties: {
                stageId: {
                    type: 'string',
                    description: 'The ID of the stage to update',
                },
                name: {
                    type: 'string',
                    description: 'New name for the stage',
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
                    description: 'New position in the pipeline',
                },
            },
            required: ['stageId'],
        },
    },
    {
        name: 'delete_stage',
        description: 'Delete a stage. WARNING: Cannot delete stage if it contains deals. Move deals to another stage first.',
        inputSchema: {
            type: 'object',
            properties: {
                stageId: {
                    type: 'string',
                    description: 'The ID of the stage to delete',
                },
            },
            required: ['stageId'],
        },
    },
];
/**
 * Handle stage tool calls
 */
export async function handleStageTool(toolName, args, client) {
    switch (toolName) {
        case 'list_stages':
            return await listStages(client, args);
        case 'create_stage':
            return await createStage(client, args);
        case 'update_stage':
            return await updateStage(client, args);
        case 'delete_stage':
            return await deleteStage(client, args);
        default:
            throw new Error(`Unknown stage tool: ${toolName}`);
    }
}
//# sourceMappingURL=stages.js.map