/**
 * Authentication utilities for MCP Server
 *
 * Supports bearer token authentication compatible with the existing
 * Chatwoot token system in Waly CRM.
 */

import { config } from './config.js';

export interface AuthHeaders extends Record<string, string> {
  'Authorization': string;
  'Content-Type': string;
}

/**
 * Get authentication headers for API requests
 * @param bearerToken - Optional bearer token, falls back to config default
 * @returns Headers object with Authorization
 */
export function getAuthHeaders(bearerToken?: string): AuthHeaders {
  const token = bearerToken || config.defaultBearerToken;

  if (!token) {
    throw new Error('No bearer token provided. Set CRM_BEARER_TOKEN env variable or provide token in request.');
  }

  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

/**
 * Validate that a bearer token is available
 * @param bearerToken - Optional bearer token
 * @returns true if valid token is available
 */
export function hasValidToken(bearerToken?: string): boolean {
  return !!(bearerToken || config.defaultBearerToken);
}
