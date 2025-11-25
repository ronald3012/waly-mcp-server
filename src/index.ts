#!/usr/bin/env node

// Load environment variables from .env file
import 'dotenv/config';

/**
 * Waly CRM MCP Server
 *
 * Model Context Protocol server for AI agent integration with Waly CRM.
 * Provides 47 tools across 9 categories:
 * - Pipelines (5 tools)
 * - Deals (7 tools)
 * - Stages (4 tools)
 * - Contacts (5 tools)
 * - Products (11 tools)
 * - Analytics (2 tools)
 * - Notes (3 tools)
 * - Calendar (5 tools)
 * - Labels (4 tools)
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import { createApiClient } from './utils/api-client.js';
import { config } from './config.js';

// Import tool definitions and handlers
import { pipelineTools, handlePipelineTool } from './tools/pipelines.js';
import { dealTools, handleDealTool } from './tools/deals.js';
import { stageTools, handleStageTool } from './tools/stages.js';
import { contactTools, handleContactTool } from './tools/contacts.js';
import { productTools, handleProductTool } from './tools/products.js';
import { analyticsTools, handleAnalyticsTool } from './tools/analytics.js';
import { noteTools, handleNoteTool } from './tools/notes.js';
import { calendarTools, handleCalendarTool } from './tools/calendar.js';
import { labelTools, handleLabelTool } from './tools/labels.js';

/**
 * Create the MCP server instance
 */
const server = new Server(
  {
    name: 'waly-crm',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

/**
 * All available tools combined
 */
const allTools = [
  ...pipelineTools,
  ...dealTools,
  ...stageTools,
  ...contactTools,
  ...productTools,
  ...analyticsTools,
  ...noteTools,
  ...calendarTools,
  ...labelTools,
];

/**
 * Handle list_tools request
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: allTools,
  };
});

/**
 * Handle call_tool request
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    // Extract bearer token from arguments if provided
    const bearerToken = (args as any)?._bearerToken || config.defaultBearerToken;

    // Create API client with token
    const client = createApiClient(bearerToken);

    let result: any;

    // Route to appropriate handler based on tool category
    if (pipelineTools.some(t => t.name === name)) {
      result = await handlePipelineTool(name, args, client);
    } else if (dealTools.some(t => t.name === name)) {
      result = await handleDealTool(name, args, client);
    } else if (stageTools.some(t => t.name === name)) {
      result = await handleStageTool(name, args, client);
    } else if (contactTools.some(t => t.name === name)) {
      result = await handleContactTool(name, args, client);
    } else if (productTools.some(t => t.name === name)) {
      result = await handleProductTool(name, args, client);
    } else if (analyticsTools.some(t => t.name === name)) {
      result = await handleAnalyticsTool(name, args, client);
    } else if (noteTools.some(t => t.name === name)) {
      result = await handleNoteTool(name, args, client);
    } else if (calendarTools.some(t => t.name === name)) {
      result = await handleCalendarTool(name, args, client);
    } else if (labelTools.some(t => t.name === name)) {
      result = await handleLabelTool(name, args, client);
    } else {
      throw new McpError(
        ErrorCode.MethodNotFound,
        `Unknown tool: ${name}`
      );
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    if (error instanceof McpError) {
      throw error;
    }

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    throw new McpError(
      ErrorCode.InternalError,
      `Tool execution failed: ${errorMessage}`
    );
  }
});

/**
 * Start the server
 */
async function main() {
  console.error('Starting Waly CRM MCP Server...');
  console.error(`API URL: ${config.apiUrl}`);
  console.error(`Default token configured: ${!!config.defaultBearerToken}`);
  console.error(`Available tools: ${allTools.length}`);
  console.error('');

  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('Waly CRM MCP Server running on stdio');
  console.error('Ready to accept requests from AI agents');
}

main().catch((error) => {
  console.error('Fatal error starting server:', error);
  process.exit(1);
});
