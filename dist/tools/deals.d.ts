/**
 * Deal Management Tools
 *
 * Tools for managing deals (opportunities) in Waly CRM
 */
import { CRMApiClient } from '../utils/api-client.js';
/**
 * List deals with optional filters
 * Returns summarized deals to reduce token consumption
 */
export declare function listDeals(client: CRMApiClient, args?: unknown): Promise<any>;
/**
 * Get detailed information about a specific deal
 */
export declare function getDealDetails(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Create a new deal
 */
export declare function createDeal(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Update an existing deal
 */
export declare function updateDeal(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Move a deal to a different stage
 */
export declare function moveDealToStage(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Delete a deal
 */
export declare function deleteDeal(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    message: string;
}>;
/**
 * Get activity timeline for a deal
 */
export declare function getDealActivities(client: CRMApiClient, args: unknown): Promise<{
    activities: any;
    count: any;
}>;
/**
 * MCP Tool definitions for deals
 */
export declare const dealTools: ({
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            pipelineId: {
                type: string;
                description: string;
            };
            stageId: {
                type: string;
                description: string;
            };
            labelId: {
                type: string;
                description: string;
            };
            assignedToId: {
                type: string;
                description: string;
            };
            priority: {
                type: string;
                description: string;
                enum?: undefined;
                default?: undefined;
            };
            search: {
                type: string;
                description: string;
            };
            dealId?: undefined;
            title?: undefined;
            description?: undefined;
            value?: undefined;
            currency?: undefined;
            contactId?: undefined;
            labelIds?: undefined;
            expectedCloseAt?: undefined;
            fieldValues?: undefined;
            status?: undefined;
            closedAt?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            dealId: {
                type: string;
                description: string;
            };
            pipelineId?: undefined;
            stageId?: undefined;
            labelId?: undefined;
            assignedToId?: undefined;
            priority?: undefined;
            search?: undefined;
            title?: undefined;
            description?: undefined;
            value?: undefined;
            currency?: undefined;
            contactId?: undefined;
            labelIds?: undefined;
            expectedCloseAt?: undefined;
            fieldValues?: undefined;
            status?: undefined;
            closedAt?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            title: {
                type: string;
                description: string;
            };
            description: {
                type: string;
                description: string;
            };
            value: {
                type: string;
                description: string;
                default: number;
            };
            currency: {
                type: string;
                description: string;
                default: string;
            };
            priority: {
                type: string;
                enum: string[];
                description: string;
                default: string;
            };
            pipelineId: {
                type: string;
                description: string;
            };
            stageId: {
                type: string;
                description: string;
            };
            contactId: {
                type: string;
                description: string;
            };
            assignedToId: {
                type: string;
                description: string;
            };
            labelIds: {
                type: string;
                items: {
                    type: string;
                };
                description: string;
            };
            expectedCloseAt: {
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
            labelId?: undefined;
            search?: undefined;
            dealId?: undefined;
            status?: undefined;
            closedAt?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            dealId: {
                type: string;
                description: string;
            };
            title: {
                type: string;
                description: string;
            };
            description: {
                type: string;
                description: string;
            };
            value: {
                type: string;
                description: string;
                default?: undefined;
            };
            currency: {
                type: string;
                description: string;
                default?: undefined;
            };
            priority: {
                type: string;
                enum: string[];
                description: string;
                default?: undefined;
            };
            status: {
                type: string;
                enum: string[];
                description: string;
            };
            stageId: {
                type: string;
                description: string;
            };
            contactId: {
                type: string;
                description: string;
            };
            assignedToId: {
                type: string;
                description: string;
            };
            labelIds: {
                type: string;
                items: {
                    type: string;
                };
                description: string;
            };
            expectedCloseAt: {
                type: string;
                description: string;
            };
            closedAt: {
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
            pipelineId?: undefined;
            labelId?: undefined;
            search?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            dealId: {
                type: string;
                description: string;
            };
            stageId: {
                type: string;
                description: string;
            };
            pipelineId?: undefined;
            labelId?: undefined;
            assignedToId?: undefined;
            priority?: undefined;
            search?: undefined;
            title?: undefined;
            description?: undefined;
            value?: undefined;
            currency?: undefined;
            contactId?: undefined;
            labelIds?: undefined;
            expectedCloseAt?: undefined;
            fieldValues?: undefined;
            status?: undefined;
            closedAt?: undefined;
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
            stageId?: undefined;
            labelId?: undefined;
            assignedToId?: undefined;
            priority?: undefined;
            search?: undefined;
            dealId?: undefined;
            title?: undefined;
            description?: undefined;
            value?: undefined;
            currency?: undefined;
            contactId?: undefined;
            labelIds?: undefined;
            expectedCloseAt?: undefined;
            fieldValues?: undefined;
            status?: undefined;
            closedAt?: undefined;
        };
        required: string[];
    };
})[];
/**
 * List the custom field definitions configured for a pipeline (read-only).
 * The agent uses this to know which keys, types, and options exist before populating fieldValues.
 */
export declare function listPipelineFields(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    pipelineId: string;
    fields: any;
    note: string;
}>;
/**
 * Handle deal tool calls
 */
export declare function handleDealTool(toolName: string, args: unknown, client: CRMApiClient): Promise<any>;
//# sourceMappingURL=deals.d.ts.map