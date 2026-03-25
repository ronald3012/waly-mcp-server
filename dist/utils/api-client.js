/**
 * API Client for Waly CRM
 *
 * Wrapper around fetch to call internal CRM APIs
 */
import fetch from 'node-fetch';
import { config } from '../config.js';
import { getAuthHeaders } from '../auth.js';
export class CRMApiClient {
    bearerToken;
    constructor(bearerToken) {
        this.bearerToken = bearerToken;
    }
    /**
     * Make a GET request to the CRM API
     */
    async get(endpoint, params) {
        const url = new URL(`${config.apiUrl}${endpoint}`);
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined && value !== null) {
                    url.searchParams.append(key, value);
                }
            });
        }
        try {
            const response = await fetch(url.toString(), {
                method: 'GET',
                headers: getAuthHeaders(this.bearerToken),
            });
            const data = await response.json();
            return {
                success: response.ok,
                data: response.ok ? data : undefined,
                error: !response.ok ? (data.error || data.message || 'Request failed') : undefined,
                status: response.status,
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 500,
            };
        }
    }
    /**
     * Make a POST request to the CRM API
     */
    async post(endpoint, body) {
        try {
            const response = await fetch(`${config.apiUrl}${endpoint}`, {
                method: 'POST',
                headers: getAuthHeaders(this.bearerToken),
                body: body ? JSON.stringify(body) : undefined,
            });
            const data = await response.json();
            return {
                success: response.ok,
                data: response.ok ? data : undefined,
                error: !response.ok ? (data.error || data.message || 'Request failed') : undefined,
                status: response.status,
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 500,
            };
        }
    }
    /**
     * Make a PUT request to the CRM API
     */
    async put(endpoint, body) {
        try {
            const response = await fetch(`${config.apiUrl}${endpoint}`, {
                method: 'PUT',
                headers: getAuthHeaders(this.bearerToken),
                body: body ? JSON.stringify(body) : undefined,
            });
            const data = await response.json();
            return {
                success: response.ok,
                data: response.ok ? data : undefined,
                error: !response.ok ? (data.error || data.message || 'Request failed') : undefined,
                status: response.status,
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 500,
            };
        }
    }
    /**
     * Make a DELETE request to the CRM API
     */
    async delete(endpoint) {
        try {
            const response = await fetch(`${config.apiUrl}${endpoint}`, {
                method: 'DELETE',
                headers: getAuthHeaders(this.bearerToken),
            });
            // DELETE might return empty response
            const text = await response.text();
            const data = text ? JSON.parse(text) : {};
            return {
                success: response.ok,
                data: response.ok ? data : undefined,
                error: !response.ok ? (data.error || data.message || 'Request failed') : undefined,
                status: response.status,
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                status: 500,
            };
        }
    }
}
/**
 * Create a new API client instance
 */
export function createApiClient(bearerToken) {
    return new CRMApiClient(bearerToken);
}
//# sourceMappingURL=api-client.js.map