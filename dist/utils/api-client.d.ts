/**
 * API Client for Waly CRM
 *
 * Wrapper around fetch to call internal CRM APIs
 */
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    status: number;
}
export declare class CRMApiClient {
    private bearerToken?;
    constructor(bearerToken?: string);
    /**
     * Make a GET request to the CRM API
     */
    get<T = any>(endpoint: string, params?: Record<string, string>): Promise<ApiResponse<T>>;
    /**
     * Make a POST request to the CRM API
     */
    post<T = any>(endpoint: string, body?: any): Promise<ApiResponse<T>>;
    /**
     * Make a PUT request to the CRM API
     */
    put<T = any>(endpoint: string, body?: any): Promise<ApiResponse<T>>;
    /**
     * Make a DELETE request to the CRM API
     */
    delete<T = any>(endpoint: string): Promise<ApiResponse<T>>;
}
/**
 * Create a new API client instance
 */
export declare function createApiClient(bearerToken?: string): CRMApiClient;
//# sourceMappingURL=api-client.d.ts.map