/**
 * Analytics and Reporting Tools
 *
 * Tools for generating insights and analytics from CRM data
 */
import { CRMApiClient } from '../utils/api-client.js';
/**
 * Get analytics for a pipeline
 */
export declare function getPipelineAnalytics(client: CRMApiClient, args: unknown): Promise<{
    pipelineId: string;
    pipelineName: any;
    totalDeals: any;
    totalValue: any;
    currency: any;
    dealsByStage: any;
    dealsByStatus: {
        active: any;
        won: any;
        lost: any;
    };
    dealsByPriority: {
        high: any;
        medium: any;
        low: any;
    };
    conversionRate: string;
    averageDealValue: string;
    dealsWithContact: any;
    dealsWithoutContact: any;
    assignedDeals: any;
    unassignedDeals: any;
}>;
/**
 * Get a complete snapshot of the kanban board
 * Returns optimized view with only top deals per stage to reduce token consumption
 */
export declare function getKanbanSnapshot(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * MCP Tool definitions for analytics
 */
export declare const analyticsTools: {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            pipelineId: {
                type: string;
                description: string;
            };
        };
        required: string[];
    };
}[];
/**
 * Handle analytics tool calls
 */
export declare function handleAnalyticsTool(toolName: string, args: unknown, client: CRMApiClient): Promise<any>;
//# sourceMappingURL=analytics.d.ts.map