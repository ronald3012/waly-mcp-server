/**
 * Calendar Event Management Tools
 *
 * Tools for managing calendar events in Waly CRM
 */
import { CRMApiClient } from '../utils/api-client.js';
/**
 * List calendar events with optional date filters
 */
export declare function listCalendarEvents(client: CRMApiClient, args?: unknown): Promise<any>;
/**
 * Create a new calendar event
 */
export declare function createCalendarEvent(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Get detailed information about a specific calendar event
 */
export declare function getCalendarEvent(client: CRMApiClient, args: unknown): Promise<any>;
/**
 * Update an existing calendar event
 */
export declare function updateCalendarEvent(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    event: any;
    message: string;
}>;
/**
 * Delete a calendar event
 */
export declare function deleteCalendarEvent(client: CRMApiClient, args: unknown): Promise<{
    success: boolean;
    message: any;
}>;
/**
 * MCP Tool definitions for calendar
 */
export declare const calendarTools: ({
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            start: {
                type: string;
                description: string;
            };
            end: {
                type: string;
                description: string;
            };
            title?: undefined;
            description?: undefined;
            allDay?: undefined;
            color?: undefined;
            dealId?: undefined;
            assignedToId?: undefined;
            eventId?: undefined;
        };
        required?: undefined;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            title: {
                type: string;
                description: string;
            };
            description: {
                type: string;
                description: string;
            };
            start: {
                type: string;
                description: string;
            };
            end: {
                type: string;
                description: string;
            };
            allDay: {
                type: string;
                description: string;
                default: boolean;
            };
            color: {
                type: string;
                description: string;
            };
            dealId: {
                type: string;
                description: string;
            };
            assignedToId: {
                type: string;
                description: string;
            };
            eventId?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            eventId: {
                type: string;
                description: string;
            };
            start?: undefined;
            end?: undefined;
            title?: undefined;
            description?: undefined;
            allDay?: undefined;
            color?: undefined;
            dealId?: undefined;
            assignedToId?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            eventId: {
                type: string;
                description: string;
            };
            title: {
                type: string;
                description: string;
            };
            description: {
                type: string;
                description: string;
            };
            start: {
                type: string;
                description: string;
            };
            end: {
                type: string;
                description: string;
            };
            allDay: {
                type: string;
                description: string;
                default?: undefined;
            };
            color: {
                type: string;
                description: string;
            };
            dealId: {
                type: string;
                description: string;
            };
            assignedToId: {
                type: string;
                description: string;
            };
        };
        required: string[];
    };
})[];
/**
 * Handle calendar tool calls
 */
export declare function handleCalendarTool(toolName: string, args: unknown, client: CRMApiClient): Promise<any>;
//# sourceMappingURL=calendar.d.ts.map