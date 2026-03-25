/**
 * Stage Management Tools
 *
 * Tools for managing pipeline stages (kanban columns) in Waly CRM
 */
import { CRMApiClient } from '../utils/api-client.js';
/**
 * List all stages for a pipeline
 */
export declare function listStages(client: CRMApiClient, args: unknown): Promise<{
    stages: any;
    count: any;
    pipelineId: string;
}>;
/**
 * Create a new stage in a pipeline
 */
export declare function createStage(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Update an existing stage
 */
export declare function updateStage(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Delete a stage
 */
export declare function deleteStage(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    message: string;
}>;
/**
 * MCP Tool definitions for stages
 */
export declare const stageTools: ({
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            pipelineId: {
                type: string;
                description: string;
            };
            name?: undefined;
            description?: undefined;
            color?: undefined;
            order?: undefined;
            stageId?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            pipelineId: {
                type: string;
                description: string;
            };
            name: {
                type: string;
                description: string;
            };
            description: {
                type: string;
                description: string;
            };
            color: {
                type: string;
                description: string;
                default: string;
            };
            order: {
                type: string;
                description: string;
            };
            stageId?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            stageId: {
                type: string;
                description: string;
            };
            name: {
                type: string;
                description: string;
            };
            description: {
                type: string;
                description: string;
            };
            color: {
                type: string;
                description: string;
                default?: undefined;
            };
            order: {
                type: string;
                description: string;
            };
            pipelineId?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            stageId: {
                type: string;
                description: string;
            };
            pipelineId?: undefined;
            name?: undefined;
            description?: undefined;
            color?: undefined;
            order?: undefined;
        };
        required: string[];
    };
})[];
/**
 * Handle stage tool calls
 */
export declare function handleStageTool(toolName: string, args: unknown, client: CRMApiClient): Promise<any>;
//# sourceMappingURL=stages.d.ts.map