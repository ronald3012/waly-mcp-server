/**
 * Calendar Event Management Tools
 *
 * Tools for managing calendar events in Waly CRM
 */
import { z } from 'zod';
import { validators, validateArgs } from '../utils/validators.js';
import { addResponseNote } from '../utils/response-formatter.js';
/**
 * List calendar events with optional date filters
 */
export async function listCalendarEvents(client, args = {}) {
    const schema = z.object({
        start: z.string().datetime().optional(),
        end: z.string().datetime().optional(),
    });
    const filters = validateArgs(schema, args);
    // Build query params
    const params = {};
    if (filters.start)
        params.start = filters.start;
    if (filters.end)
        params.end = filters.end;
    const response = await client.get('/calendar', params);
    if (!response.success) {
        throw new Error(`Failed to list calendar events: ${response.error}`);
    }
    const events = response.data || [];
    return addResponseNote({
        events,
        count: events.length,
        filters,
    }, 'Calendar events listed successfully. Use get_calendar_event(eventId) for complete information about a specific event.');
}
/**
 * Create a new calendar event
 */
export async function createCalendarEvent(client, args) {
    const schema = z.object({
        title: z.string().min(1, 'Event title is required').max(200),
        description: z.string().optional(),
        start: z.string().datetime('Invalid start date format'),
        end: z.string().datetime('Invalid end date format'),
        allDay: z.boolean().default(false),
        color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be in hex format (e.g., #036658)').optional(),
        dealId: z.string().optional().nullable(),
        assignedToId: z.string().optional().nullable(),
    });
    const data = validateArgs(schema, args);
    const response = await client.post('/calendar', data);
    if (!response.success) {
        throw new Error(`Failed to create calendar event: ${response.error}`);
    }
    return addResponseNote({
        success: true,
        event: response.data,
        message: `Event "${data.title}" created successfully`,
    }, 'Calendar event created successfully.');
}
/**
 * Get detailed information about a specific calendar event
 */
export async function getCalendarEvent(client, args) {
    const schema = z.object({
        eventId: validators.eventId,
    });
    const { eventId } = validateArgs(schema, args);
    const response = await client.get(`/calendar/${eventId}`);
    if (!response.success) {
        throw new Error(`Failed to get calendar event: ${response.error}`);
    }
    return response.data;
}
/**
 * Update an existing calendar event
 */
export async function updateCalendarEvent(client, args) {
    const schema = z.object({
        eventId: validators.eventId,
        title: z.string().min(1).max(200).optional(),
        description: z.string().optional(),
        start: z.string().datetime().optional(),
        end: z.string().datetime().optional(),
        allDay: z.boolean().optional(),
        color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be in hex format').optional(),
        dealId: z.string().optional().nullable(),
        assignedToId: z.string().optional().nullable(),
    });
    const { eventId, ...updateData } = validateArgs(schema, args);
    const response = await client.put(`/calendar/${eventId}`, updateData);
    if (!response.success) {
        throw new Error(`Failed to update calendar event: ${response.error}`);
    }
    return {
        success: true,
        event: response.data,
        message: 'Calendar event updated successfully',
    };
}
/**
 * Delete a calendar event
 */
export async function deleteCalendarEvent(client, args) {
    const schema = z.object({
        eventId: validators.eventId,
    });
    const { eventId } = validateArgs(schema, args);
    const response = await client.delete(`/calendar/${eventId}`);
    if (!response.success) {
        throw new Error(`Failed to delete calendar event: ${response.error}`);
    }
    return {
        success: true,
        message: response.data?.message || 'Calendar event deleted successfully',
    };
}
/**
 * MCP Tool definitions for calendar
 */
export const calendarTools = [
    {
        name: 'list_calendar_events',
        description: 'List calendar events with optional date range filters.',
        inputSchema: {
            type: 'object',
            properties: {
                start: {
                    type: 'string',
                    description: 'Filter events starting from this date (ISO 8601 format, e.g., 2024-01-01T00:00:00Z)',
                },
                end: {
                    type: 'string',
                    description: 'Filter events ending before this date (ISO 8601 format)',
                },
            },
        },
    },
    {
        name: 'create_calendar_event',
        description: 'Create a new calendar event. Can optionally be associated with a deal or assigned to a user.',
        inputSchema: {
            type: 'object',
            properties: {
                title: {
                    type: 'string',
                    description: 'Event title (required, max 200 characters)',
                },
                description: {
                    type: 'string',
                    description: 'Optional event description',
                },
                start: {
                    type: 'string',
                    description: 'Event start date and time (ISO 8601 format, e.g., 2024-01-01T10:00:00Z)',
                },
                end: {
                    type: 'string',
                    description: 'Event end date and time (ISO 8601 format)',
                },
                allDay: {
                    type: 'boolean',
                    description: 'Whether this is an all-day event',
                    default: false,
                },
                color: {
                    type: 'string',
                    description: 'Event color in hex format (e.g., #036658)',
                },
                dealId: {
                    type: 'string',
                    description: 'Optional deal ID to associate with this event',
                },
                assignedToId: {
                    type: 'string',
                    description: 'Optional user ID to assign this event to',
                },
            },
            required: ['title', 'start', 'end'],
        },
    },
    {
        name: 'get_calendar_event',
        description: 'Get detailed information about a specific calendar event.',
        inputSchema: {
            type: 'object',
            properties: {
                eventId: {
                    type: 'string',
                    description: 'The ID of the calendar event to retrieve',
                },
            },
            required: ['eventId'],
        },
    },
    {
        name: 'update_calendar_event',
        description: 'Update an existing calendar event. All fields are optional.',
        inputSchema: {
            type: 'object',
            properties: {
                eventId: {
                    type: 'string',
                    description: 'The ID of the event to update',
                },
                title: {
                    type: 'string',
                    description: 'New event title',
                },
                description: {
                    type: 'string',
                    description: 'New event description',
                },
                start: {
                    type: 'string',
                    description: 'New start date and time (ISO 8601 format)',
                },
                end: {
                    type: 'string',
                    description: 'New end date and time (ISO 8601 format)',
                },
                allDay: {
                    type: 'boolean',
                    description: 'Whether this is an all-day event',
                },
                color: {
                    type: 'string',
                    description: 'Event color in hex format',
                },
                dealId: {
                    type: 'string',
                    description: 'Deal ID to associate with (use null to remove association)',
                },
                assignedToId: {
                    type: 'string',
                    description: 'User ID to assign to (use null to remove assignment)',
                },
            },
            required: ['eventId'],
        },
    },
    {
        name: 'delete_calendar_event',
        description: 'Delete a calendar event permanently.',
        inputSchema: {
            type: 'object',
            properties: {
                eventId: {
                    type: 'string',
                    description: 'The ID of the event to delete',
                },
            },
            required: ['eventId'],
        },
    },
];
/**
 * Handle calendar tool calls
 */
export async function handleCalendarTool(toolName, args, client) {
    switch (toolName) {
        case 'list_calendar_events':
            return await listCalendarEvents(client, args);
        case 'create_calendar_event':
            return await createCalendarEvent(client, args);
        case 'get_calendar_event':
            return await getCalendarEvent(client, args);
        case 'update_calendar_event':
            return await updateCalendarEvent(client, args);
        case 'delete_calendar_event':
            return await deleteCalendarEvent(client, args);
        default:
            throw new Error(`Unknown calendar tool: ${toolName}`);
    }
}
//# sourceMappingURL=calendar.js.map