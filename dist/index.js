#!/usr/bin/env node
// Load environment variables from .env file
import 'dotenv/config';
/**
 * Waly CRM MCP Server
 *
 * Model Context Protocol server for AI agent integration with Waly CRM.
 * Supports multiple transports:
 * - stdio: For Claude Desktop and similar clients
 * - HTTP/SSE (legacy): Protocol version 2024-11-05
 * - Streamable HTTP: Protocol version 2025-03-26
 *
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
 *
 * Usage:
 * - stdio mode (default): npm run start
 * - HTTP mode: npm run start:http [--port 3001]
 */
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { CallToolRequestSchema, ListToolsRequestSchema, ErrorCode, McpError, isInitializeRequest, } from '@modelcontextprotocol/sdk/types.js';
import express from 'express';
import cors from 'cors';
import { randomUUID } from 'node:crypto';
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
import { leadTools, handleLeadTool } from './tools/leads.js';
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
    ...leadTools,
];
/**
 * Create and configure an MCP server instance
 * @param externalBearerToken - Optional bearer token from HTTP Authorization header
 */
function createServer(externalBearerToken) {
    const server = new Server({
        name: 'waly-crm',
        version: '1.0.0',
    }, {
        capabilities: {
            tools: {},
        },
    });
    // Handle list_tools request
    server.setRequestHandler(ListToolsRequestSchema, async () => {
        return {
            tools: allTools,
        };
    });
    // Handle call_tool request
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name, arguments: args } = request.params;
        try {
            // Extract bearer token with priority: args > HTTP header > env variable
            const bearerToken = args?._bearerToken || externalBearerToken || config.defaultBearerToken;
            // Create API client with token
            const client = createApiClient(bearerToken);
            let result;
            // Route to appropriate handler based on tool category
            if (pipelineTools.some(t => t.name === name)) {
                result = await handlePipelineTool(name, args, client);
            }
            else if (dealTools.some(t => t.name === name)) {
                result = await handleDealTool(name, args, client);
            }
            else if (stageTools.some(t => t.name === name)) {
                result = await handleStageTool(name, args, client);
            }
            else if (contactTools.some(t => t.name === name)) {
                result = await handleContactTool(name, args, client);
            }
            else if (productTools.some(t => t.name === name)) {
                result = await handleProductTool(name, args, client);
            }
            else if (analyticsTools.some(t => t.name === name)) {
                result = await handleAnalyticsTool(name, args, client);
            }
            else if (noteTools.some(t => t.name === name)) {
                result = await handleNoteTool(name, args, client);
            }
            else if (calendarTools.some(t => t.name === name)) {
                result = await handleCalendarTool(name, args, client);
            }
            else if (labelTools.some(t => t.name === name)) {
                result = await handleLabelTool(name, args, client);
            }
            else if (leadTools.some(t => t.name === name)) {
                result = await handleLeadTool(name, args, client);
            }
            else {
                throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
            }
            return {
                content: [
                    {
                        type: 'text',
                        text: JSON.stringify(result, null, 2),
                    },
                ],
            };
        }
        catch (error) {
            if (error instanceof McpError) {
                throw error;
            }
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            throw new McpError(ErrorCode.InternalError, `Tool execution failed: ${errorMessage}`);
        }
    });
    return server;
}
/**
 * Parse command line arguments
 */
function parseArgs() {
    const args = process.argv.slice(2);
    const useHttp = args.includes('--http') || args.includes('-h');
    let port = 4005; // Default port
    const portIndex = args.findIndex(a => a === '--port' || a === '-p');
    if (portIndex !== -1 && args[portIndex + 1]) {
        port = parseInt(args[portIndex + 1], 10) || 4005;
    }
    // Also check MCP_HTTP_PORT environment variable
    if (process.env.MCP_HTTP_PORT) {
        port = parseInt(process.env.MCP_HTTP_PORT, 10) || port;
    }
    return { useHttp, port };
}
/**
 * Start the server in stdio mode
 */
async function startStdioServer() {
    console.error('Starting Waly CRM MCP Server (stdio mode)...');
    console.error(`API URL: ${config.apiUrl}`);
    console.error(`Default token configured: ${!!config.defaultBearerToken}`);
    console.error(`Available tools: ${allTools.length}`);
    console.error('');
    const server = createServer();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('Waly CRM MCP Server running on stdio');
    console.error('Ready to accept requests from AI agents');
}
/**
 * Start the server in HTTP mode (supports both SSE and Streamable HTTP)
 */
async function startHttpServer(port) {
    console.error('Starting Waly CRM MCP Server (HTTP mode)...');
    console.error(`API URL: ${config.apiUrl}`);
    console.error(`Default token configured: ${!!config.defaultBearerToken}`);
    console.error(`Available tools: ${allTools.length}`);
    console.error('');
    const app = express();
    app.use(express.json());
    // Configure CORS
    app.use(cors({
        origin: '*',
        exposedHeaders: ['Mcp-Session-Id']
    }));
    // Store active transports by session ID
    const transports = {};
    //=============================================================================
    // STREAMABLE HTTP TRANSPORT (Protocol version 2025-03-26)
    //=============================================================================
    app.all('/mcp', async (req, res) => {
        console.error(`Received ${req.method} request to /mcp`);
        // Extract bearer token from Authorization header
        const authHeader = req.headers['authorization'];
        const httpBearerToken = authHeader?.startsWith('Bearer ')
            ? authHeader.slice(7)
            : undefined;
        if (httpBearerToken) {
            console.error('Bearer token received from Authorization header');
        }
        // Auto-fix Accept header for clients like n8n that don't send the correct headers
        const acceptHeader = req.headers['accept'] || '';
        if (!acceptHeader.includes('text/event-stream')) {
            req.headers['accept'] = 'application/json, text/event-stream';
        }
        try {
            const sessionId = req.headers['mcp-session-id'];
            let transport;
            if (sessionId && transports[sessionId]) {
                const existingTransport = transports[sessionId];
                if (existingTransport instanceof StreamableHTTPServerTransport) {
                    transport = existingTransport;
                }
                else {
                    res.status(400).json({
                        jsonrpc: '2.0',
                        error: {
                            code: -32000,
                            message: 'Bad Request: Session exists but uses a different transport protocol'
                        },
                        id: null
                    });
                    return;
                }
            }
            else if (!sessionId && req.method === 'POST' && isInitializeRequest(req.body)) {
                transport = new StreamableHTTPServerTransport({
                    sessionIdGenerator: () => randomUUID(),
                    onsessioninitialized: (newSessionId) => {
                        console.error(`Streamable HTTP session initialized: ${newSessionId}`);
                        transports[newSessionId] = transport;
                    }
                });
                transport.onclose = () => {
                    const sid = transport.sessionId;
                    if (sid && transports[sid]) {
                        console.error(`Transport closed for session ${sid}`);
                        delete transports[sid];
                    }
                };
                const server = createServer(httpBearerToken);
                await server.connect(transport);
            }
            else {
                res.status(400).json({
                    jsonrpc: '2.0',
                    error: {
                        code: -32000,
                        message: 'Bad Request: No valid session ID provided'
                    },
                    id: null
                });
                return;
            }
            await transport.handleRequest(req, res, req.body);
        }
        catch (error) {
            console.error('Error handling /mcp request:', error);
            if (!res.headersSent) {
                res.status(500).json({
                    jsonrpc: '2.0',
                    error: {
                        code: -32603,
                        message: 'Internal server error'
                    },
                    id: null
                });
            }
        }
    });
    //=============================================================================
    // LEGACY SSE TRANSPORT (Protocol version 2024-11-05)
    //=============================================================================
    app.get('/sse', async (req, res) => {
        console.error('New SSE connection (legacy transport)');
        // Extract bearer token from Authorization header
        const authHeader = req.headers['authorization'];
        const httpBearerToken = authHeader?.startsWith('Bearer ')
            ? authHeader.slice(7)
            : undefined;
        if (httpBearerToken) {
            console.error('Bearer token received from Authorization header');
        }
        const transport = new SSEServerTransport('/messages', res);
        transports[transport.sessionId] = transport;
        res.on('close', () => {
            console.error('SSE connection closed');
            delete transports[transport.sessionId];
        });
        const server = createServer(httpBearerToken);
        await server.connect(transport);
    });
    app.post('/messages', async (req, res) => {
        const sessionId = req.query.sessionId;
        const existingTransport = transports[sessionId];
        if (existingTransport instanceof SSEServerTransport) {
            await existingTransport.handlePostMessage(req, res, req.body);
        }
        else if (existingTransport) {
            res.status(400).json({
                jsonrpc: '2.0',
                error: {
                    code: -32000,
                    message: 'Bad Request: Session exists but uses a different transport protocol'
                },
                id: null
            });
        }
        else {
            res.status(400).json({ error: 'No transport found for sessionId' });
        }
    });
    //=============================================================================
    // HEALTH CHECK
    //=============================================================================
    app.get('/health', (_req, res) => {
        res.json({
            status: 'ok',
            server: 'waly-crm-mcp',
            version: '1.0.0',
            tools: allTools.length,
            activeConnections: Object.keys(transports).length
        });
    });
    //=============================================================================
    // START SERVER
    //=============================================================================
    const httpServer = app.listen(port, () => {
        console.error(`Waly CRM MCP Server running on HTTP port ${port}`);
        console.error('');
        console.error('==============================================');
        console.error('SUPPORTED TRANSPORT OPTIONS:');
        console.error('');
        console.error('1. Streamable HTTP (Protocol version: 2025-03-26)');
        console.error(`   URL: http://localhost:${port}/mcp`);
        console.error('   Methods: GET, POST, DELETE');
        console.error('');
        console.error('2. Legacy SSE (Protocol version: 2024-11-05)');
        console.error(`   SSE: http://localhost:${port}/sse`);
        console.error(`   Messages: http://localhost:${port}/messages`);
        console.error('');
        console.error('3. Health Check');
        console.error(`   URL: http://localhost:${port}/health`);
        console.error('==============================================');
        console.error('');
        console.error('Ready to accept requests from AI agents');
    });
    // Handle shutdown gracefully
    process.on('SIGINT', async () => {
        console.error('Shutting down server...');
        for (const sessionId in transports) {
            try {
                console.error(`Closing transport for session ${sessionId}`);
                await transports[sessionId].close();
                delete transports[sessionId];
            }
            catch (error) {
                console.error(`Error closing transport for session ${sessionId}:`, error);
            }
        }
        httpServer.close();
        console.error('Server shutdown complete');
        process.exit(0);
    });
}
/**
 * Main entry point
 */
async function main() {
    const { useHttp, port } = parseArgs();
    if (useHttp) {
        await startHttpServer(port);
    }
    else {
        await startStdioServer();
    }
}
main().catch((error) => {
    console.error('Fatal error starting server:', error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map