/**
 * Note Management Tools
 *
 * Tools for managing notes on deals in Waly CRM
 */
import { CRMApiClient } from '../utils/api-client.js';
/**
 * Create a note on a deal
 */
export declare function createNote(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Update an existing note
 */
export declare function updateNote(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    note: any;
    message: any;
}>;
/**
 * Delete a note
 */
export declare function deleteNote(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    message: any;
}>;
/**
 * MCP Tool definitions for notes
 */
export declare const noteTools: ({
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            dealId: {
                type: string;
                description: string;
            };
            content: {
                type: string;
                description: string;
            };
            noteId?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            noteId: {
                type: string;
                description: string;
            };
            content: {
                type: string;
                description: string;
            };
            dealId?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            noteId: {
                type: string;
                description: string;
            };
            dealId?: undefined;
            content?: undefined;
        };
        required: string[];
    };
})[];
/**
 * Handle note tool calls
 */
export declare function handleNoteTool(toolName: string, args: unknown, client: CRMApiClient): Promise<any>;
//# sourceMappingURL=notes.d.ts.map