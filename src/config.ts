/**
 * MCP Server Configuration
 *
 * Environment variables required:
 * - CRM_API_URL: Base URL of the Waly CRM API (e.g., http://localhost:3000/api)
 * - CRM_BEARER_TOKEN: Chatwoot bearer token for authentication (optional, can be provided per-request)
 */

export interface MCPConfig {
  apiUrl: string;
  defaultBearerToken?: string;
}

export function loadConfig(): MCPConfig {
  const apiUrl = process.env.CRM_API_URL || 'http://localhost:3000/api';
  const defaultBearerToken = process.env.CRM_BEARER_TOKEN;

  return {
    apiUrl: apiUrl.replace(/\/$/, ''), // Remove trailing slash
    defaultBearerToken,
  };
}

export const config = loadConfig();
