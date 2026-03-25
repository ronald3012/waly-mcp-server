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
export declare function loadConfig(): MCPConfig;
export declare const config: MCPConfig;
//# sourceMappingURL=config.d.ts.map