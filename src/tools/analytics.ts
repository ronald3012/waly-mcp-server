/**
 * Analytics and Reporting Tools
 *
 * Tools for generating insights and analytics from CRM data
 */

import { z } from 'zod';
import { CRMApiClient } from '../utils/api-client.js';
import { validators, validateArgs } from '../utils/validators.js';
import { formatStageForKanban, addResponseNote } from '../utils/response-formatter.js';

/**
 * Get analytics for a pipeline
 */
export async function getPipelineAnalytics(client: CRMApiClient, args: unknown) {
  const schema = z.object({
    pipelineId: validators.pipelineId,
  });

  const { pipelineId } = validateArgs(schema, args);

  // Get pipeline with all deals
  const response = await client.get(`/pipelines/${pipelineId}`);

  if (!response.success) {
    throw new Error(`Failed to get pipeline analytics: ${response.error}`);
  }

  const pipeline = response.data;
  const stages = pipeline.stages || [];
  const deals = pipeline.deals || [];

  // Calculate analytics
  const analytics = {
    pipelineId,
    pipelineName: pipeline.name,
    totalDeals: deals.length,
    totalValue: deals.reduce((sum: number, deal: any) => sum + (deal.value || 0), 0),
    currency: deals[0]?.currency || 'USD',

    // Deals by stage
    dealsByStage: stages.map((stage: any) => {
      const stageDeals = deals.filter((deal: any) => deal.stageId === stage.id);
      return {
        stageId: stage.id,
        stageName: stage.name,
        stageOrder: stage.order,
        dealCount: stageDeals.length,
        totalValue: stageDeals.reduce((sum: number, deal: any) => sum + (deal.value || 0), 0),
      };
    }),

    // Deals by status
    dealsByStatus: {
      active: deals.filter((d: any) => d.status === 'active').length,
      won: deals.filter((d: any) => d.status === 'won').length,
      lost: deals.filter((d: any) => d.status === 'lost').length,
    },

    // Deals by priority
    dealsByPriority: {
      high: deals.filter((d: any) => d.priority === 'high').length,
      medium: deals.filter((d: any) => d.priority === 'medium').length,
      low: deals.filter((d: any) => d.priority === 'low').length,
    },

    // Conversion rates (simplified)
    conversionRate: deals.length > 0
      ? ((deals.filter((d: any) => d.status === 'won').length / deals.length) * 100).toFixed(2)
      : '0.00',

    // Average deal value
    averageDealValue: deals.length > 0
      ? (deals.reduce((sum: number, deal: any) => sum + (deal.value || 0), 0) / deals.length).toFixed(2)
      : '0.00',

    // Deals with vs without contacts
    dealsWithContact: deals.filter((d: any) => d.contactId).length,
    dealsWithoutContact: deals.filter((d: any) => !d.contactId).length,

    // Assigned vs unassigned
    assignedDeals: deals.filter((d: any) => d.assignedToId).length,
    unassignedDeals: deals.filter((d: any) => !d.assignedToId).length,
  };

  return analytics;
}

/**
 * Get a complete snapshot of the kanban board
 * Returns optimized view with only top deals per stage to reduce token consumption
 */
export async function getKanbanSnapshot(client: CRMApiClient, args: unknown) {
  const schema = z.object({
    pipelineId: validators.pipelineId,
    maxDealsPerStage: z.number().int().min(1).max(20).optional().default(5), // Limit deals per stage
  });

  const { pipelineId, maxDealsPerStage } = validateArgs(schema, args);

  // Get pipeline with all deals
  const response = await client.get(`/pipelines/${pipelineId}`);

  if (!response.success) {
    throw new Error(`Failed to get kanban snapshot: ${response.error}`);
  }

  const pipeline = response.data;
  const stages = pipeline.stages || [];
  const deals = pipeline.deals || [];

  // Build optimized kanban view with summarized deals
  const optimizedStages = stages.map((stage: any) =>
    formatStageForKanban(stage, deals, maxDealsPerStage)
  );

  const kanban = {
    pipelineId,
    pipelineName: pipeline.name,
    pipelineColor: pipeline.color,
    stages: optimizedStages,
    summary: {
      totalStages: stages.length,
      totalDeals: deals.length,
      totalValue: deals.reduce((sum: number, deal: any) => sum + (deal.value || 0), 0),
      currency: deals[0]?.currency || 'USD',
    },
  };

  // Check if any stage has more deals than shown
  const hasHiddenDeals = optimizedStages.some((s: any) => s.hasMore);

  return addResponseNote(
    kanban,
    hasHiddenDeals
      ? `Showing top ${maxDealsPerStage} deals per stage. Use list_deals(stageId: "...") to see all deals in a specific stage.`
      : 'Use get_deal_details(dealId) for complete information about a specific deal.'
  );
}

/**
 * MCP Tool definitions for analytics
 */
export const analyticsTools = [
  {
    name: 'get_pipeline_analytics',
    description: 'Get comprehensive analytics for a pipeline including deal counts by stage, conversion rates, average values, and distribution metrics.',
    inputSchema: {
      type: 'object',
      properties: {
        pipelineId: {
          type: 'string',
          description: 'The ID of the pipeline to analyze',
        },
      },
      required: ['pipelineId'],
    },
  },
  {
    name: 'get_kanban_snapshot',
    description: 'Get a complete snapshot of the kanban board showing all stages and deals organized by stage, perfect for visualizing the current state.',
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
];

/**
 * Handle analytics tool calls
 */
export async function handleAnalyticsTool(
  toolName: string,
  args: unknown,
  client: CRMApiClient
): Promise<any> {
  switch (toolName) {
    case 'get_pipeline_analytics':
      return await getPipelineAnalytics(client, args);
    case 'get_kanban_snapshot':
      return await getKanbanSnapshot(client, args);
    default:
      throw new Error(`Unknown analytics tool: ${toolName}`);
  }
}
