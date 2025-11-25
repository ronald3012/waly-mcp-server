/**
 * API Client for Waly CRM
 *
 * Wrapper around fetch to call internal CRM APIs
 */

import fetch from 'node-fetch';
import { config } from '../config.js';
import { getAuthHeaders } from '../auth.js';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  status: number;
}

export class CRMApiClient {
  private bearerToken?: string;

  constructor(bearerToken?: string) {
    this.bearerToken = bearerToken;
  }

  /**
   * Make a GET request to the CRM API
   */
  async get<T = any>(endpoint: string, params?: Record<string, string>): Promise<ApiResponse<T>> {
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

      const data = await response.json() as any;

      return {
        success: response.ok,
        data: response.ok ? (data as T) : undefined,
        error: !response.ok ? (data.error || data.message || 'Request failed') : undefined,
        status: response.status,
      };
    } catch (error) {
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
  async post<T = any>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${config.apiUrl}${endpoint}`, {
        method: 'POST',
        headers: getAuthHeaders(this.bearerToken),
        body: body ? JSON.stringify(body) : undefined,
      });

      const data = await response.json() as any;

      return {
        success: response.ok,
        data: response.ok ? (data as T) : undefined,
        error: !response.ok ? (data.error || data.message || 'Request failed') : undefined,
        status: response.status,
      };
    } catch (error) {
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
  async put<T = any>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${config.apiUrl}${endpoint}`, {
        method: 'PUT',
        headers: getAuthHeaders(this.bearerToken),
        body: body ? JSON.stringify(body) : undefined,
      });

      const data = await response.json() as any;

      return {
        success: response.ok,
        data: response.ok ? (data as T) : undefined,
        error: !response.ok ? (data.error || data.message || 'Request failed') : undefined,
        status: response.status,
      };
    } catch (error) {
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
  async delete<T = any>(endpoint: string): Promise<ApiResponse<T>> {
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
    } catch (error) {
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
export function createApiClient(bearerToken?: string): CRMApiClient {
  return new CRMApiClient(bearerToken);
}
