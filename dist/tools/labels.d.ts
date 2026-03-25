/**
 * Label Management Tools
 *
 * Tools for managing labels (tags) in Waly CRM.
 * Labels can be of type "deal" or "contact" and are used to categorize
 * and filter deals and contacts.
 */
import { CRMApiClient } from '../utils/api-client.js';
/**
 * List labels with optional type filter
 */
export declare function listLabels(client: CRMApiClient, args?: unknown): Promise<any>;
/**
 * Create a new label
 */
export declare function createLabel(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Update an existing label
 */
export declare function updateLabel(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    label: any;
    message: string;
}>;
/**
 * Delete a label
 */
export declare function deleteLabel(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    message: any;
}>;
/**
 * MCP Tool definitions for labels
 */
export declare const labelTools: ({
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            type: {
                type: string;
                enum: string[];
                description: string;
            };
            name?: undefined;
            color?: undefined;
            labelId?: undefined;
        };
        required?: undefined;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            name: {
                type: string;
                description: string;
            };
            color: {
                type: string;
                description: string;
            };
            type: {
                type: string;
                enum: string[];
                description: string;
            };
            labelId?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            labelId: {
                type: string;
                description: string;
            };
            name: {
                type: string;
                description: string;
            };
            color: {
                type: string;
                description: string;
            };
            type?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            labelId: {
                type: string;
                description: string;
            };
            type?: undefined;
            name?: undefined;
            color?: undefined;
        };
        required: string[];
    };
})[];
/**
 * Handle label tool calls
 */
export declare function handleLabelTool(toolName: string, args: unknown, client: CRMApiClient): Promise<any>;
//# sourceMappingURL=labels.d.ts.map