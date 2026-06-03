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
 * Create a new deal.
 *
 * Accepts a flat `data` object: pass any field (native or pipeline-scoped custom)
 * as a top-level key. The MCP fetches the pipeline's field schema and routes
 * each key to the right place. `pipelineId` and `stageId` are required at the
 * native level so we know which schema to load.
 *
 * Note: deals don't have an `additionalInfo` bucket like contacts. Any key that
 * isn't a native deal field nor a defined custom field for the pipeline is
 * surfaced as an error (the API would silently ignore it otherwise).
 */
export declare function createDeal(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    error: string;
    payload?: undefined;
    dealId?: undefined;
    deal?: undefined;
    message?: undefined;
    routedSummary?: undefined;
} | {
    success: boolean;
    error: string;
    payload: Record<string, any>;
    dealId?: undefined;
    deal?: undefined;
    message?: undefined;
    routedSummary?: undefined;
} | {
    success: boolean;
    dealId: any;
    deal: any;
    message: string;
    routedSummary: {
        native: string[];
        fieldValues: string[];
        additionalInfo: string[];
    };
    error?: undefined;
    payload?: undefined;
}>;
/**
 * Update an existing deal.
 *
 * Accepts a flat `data` object — same routing rules as create_deal. If the deal
 * lives in a pipeline with custom fields, you can include any of those keys
 * directly in `data`; the MCP routes them to `fieldValues`.
 */
export declare function updateDeal(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    error: string;
    payload?: undefined;
    deal?: undefined;
    message?: undefined;
    routedSummary?: undefined;
    next_steps?: undefined;
} | {
    success: boolean;
    error: string;
    payload: Record<string, any>;
    deal?: undefined;
    message?: undefined;
    routedSummary?: undefined;
    next_steps?: undefined;
} | {
    success: boolean;
    deal: any;
    message: string;
    routedSummary: {
        native: string[];
        fieldValues: string[];
        additionalInfo: string[];
    };
    next_steps: string[];
    error?: undefined;
    payload?: undefined;
}>;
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
            };
            search: {
                type: string;
                description: string;
            };
            dealId?: undefined;
            data?: undefined;
            withinMinutes?: undefined;
            stageIds?: undefined;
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
            data?: undefined;
            withinMinutes?: undefined;
            stageIds?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            data: {
                type: string;
                description: string;
                additionalProperties: boolean;
            };
            pipelineId?: undefined;
            stageId?: undefined;
            labelId?: undefined;
            assignedToId?: undefined;
            priority?: undefined;
            search?: undefined;
            dealId?: undefined;
            withinMinutes?: undefined;
            stageIds?: undefined;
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
            data: {
                type: string;
                description: string;
                additionalProperties: boolean;
            };
            pipelineId?: undefined;
            stageId?: undefined;
            labelId?: undefined;
            assignedToId?: undefined;
            priority?: undefined;
            search?: undefined;
            withinMinutes?: undefined;
            stageIds?: undefined;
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
            data?: undefined;
            withinMinutes?: undefined;
            stageIds?: undefined;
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
            withinMinutes: {
                type: string;
                description: string;
            };
            stageIds: {
                type: string;
                items: {
                    type: string;
                };
                description: string;
            };
            stageId?: undefined;
            labelId?: undefined;
            assignedToId?: undefined;
            priority?: undefined;
            search?: undefined;
            dealId?: undefined;
            data?: undefined;
        };
        required: string[];
    };
})[];
/**
 * List deals from a pipeline that had activity (any field change, stage move,
 * note added, priority adjusted) within the last N minutes. Filter applies on
 * `deal.updatedAt`.
 *
 * Designed for background reconcilers and change-watchers that should react
 * only to recent deltas instead of re-scanning the entire pipeline on every
 * cycle. If the response is empty, the caller can safely skip work for this
 * cycle.
 */
export declare function listRecentlyChangedDeals(client: CRMApiClient, args: unknown): Promise<any>;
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