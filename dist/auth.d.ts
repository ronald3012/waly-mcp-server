/**
 * Authentication utilities for MCP Server
 *
 * Supports bearer token authentication compatible with the existing
 * Chatwoot token system in Waly CRM.
 */
export interface AuthHeaders extends Record<string, string> {
    'Authorization': string;
    'Content-Type': string;
}
/**
 * Get authentication headers for API requests
 * @param bearerToken - Optional bearer token, falls back to config default
 * @returns Headers object with Authorization
 */
export declare function getAuthHeaders(bearerToken?: string): AuthHeaders;
/**
 * Validate that a bearer token is available
 * @param bearerToken - Optional bearer token
 * @returns true if valid token is available
 */
export declare function hasValidToken(bearerToken?: string): boolean;
//# sourceMappingURL=auth.d.ts.map