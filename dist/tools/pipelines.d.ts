/**
 * Pipeline Management Tools
 *
 * Tools for managing sales pipelines in Waly CRM
 */
import { CRMApiClient } from '../utils/api-client.js';
/**
 * List all pipelines for the organization
 * Returns only active pipelines with minimal information to reduce token consumption
 */
export declare function listPipelines(client: CRMApiClient): Promise<any>;
/**
 * Get detailed information about a specific pipeline
 * Returns optimized summary to reduce token consumption
 */
export declare function getPipelineDetails(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Create a new pipeline
 */
export declare function createPipeline(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Update an existing pipeline
 */
export declare function updatePipeline(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Delete a pipeline
 */
export declare function deletePipeline(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    message: string;
}>;
/**
 * MCP Tool definitions for pipelines
 */
export declare const pipelineTools: ({
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            pipelineId?: undefined;
            name?: undefined;
            description?: undefined;
            color?: undefined;
            order?: undefined;
            isActive?: undefined;
        };
        required?: undefined;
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
            name?: undefined;
            description?: undefined;
            color?: undefined;
            order?: undefined;
            isActive?: undefined;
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
                default: number;
            };
            pipelineId?: undefined;
            isActive?: undefined;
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
                default?: undefined;
            };
            order: {
                type: string;
                description: string;
                default?: undefined;
            };
            isActive: {
                type: string;
                description: string;
            };
        };
        required: string[];
    };
})[];
/**
 * Handle pipeline tool calls
 */
export declare function handlePipelineTool(toolName: string, args: unknown, client: CRMApiClient): Promise<any>;
//# sourceMappingURL=pipelines.d.ts.map