/**
 * Note Management Tools
 *
 * Tools for managing notes on deals in Waly CRM
 */
import { z } from 'zod';
import { validators, validateArgs } from '../utils/validators.js';
import { addResponseNote } from '../utils/response-formatter.js';
/**
 * Create a note on a deal
 */
export async function createNote(client, args) {
    const schema = z.object({
        dealId: validators.dealId,
        content: z.string().min(1, 'Note content is required').max(5000, 'Note content is too long'),
    });
    const { dealId, content } = validateArgs(schema, args);
    const response = await client.post('/notes', { dealId, content });
    if (!response.success) {
        throw new Error(`Failed to create note: ${response.error}`);
    }
    return addResponseNote({
        success: true,
        note: response.data,
        message: 'Note added successfully to deal',
    }, 'Note created successfully. An activity record was automatically created for this note.');
}
/**
 * Update an existing note
 */
export async function updateNote(client, args) {
    const schema = z.object({
        noteId: validators.noteId,
        content: z.string().min(1, 'Note content is required').max(5000, 'Note content is too long'),
    });
    const { noteId, content } = validateArgs(schema, args);
    const response = await client.put(`/notes/${noteId}`, { content });
    if (!response.success) {
        throw new Error(`Failed to update note: ${response.error}`);
    }
    return {
        success: true,
        note: response.data.note,
        message: response.data.message || 'Note updated successfully',
    };
}
/**
 * Delete a note
 */
export async function deleteNote(client, args) {
    const schema = z.object({
        noteId: validators.noteId,
    });
    const { noteId } = validateArgs(schema, args);
    const response = await client.delete(`/notes/${noteId}`);
    if (!response.success) {
        throw new Error(`Failed to delete note: ${response.error}`);
    }
    return {
        success: true,
        message: response.data?.message || 'Note deleted successfully',
    };
}
/**
 * MCP Tool definitions for notes
 */
export const noteTools = [
    {
        name: 'create_note',
        description: 'Add a note to a deal. Automatically creates an activity record for the note. ' +
            '⚠ `dealId` MUST be the CUID returned by register_lead, list_deals or get_deal_details (a string like "cmpqfdpr00ctlu01du0uisuy"). ' +
            'NEVER pass an email, a contact name, or the deal title as dealId — those are NOT IDs and will fail silently.',
        inputSchema: {
            type: 'object',
            properties: {
                dealId: {
                    type: 'string',
                    description: 'The CUID of the deal (e.g. "cmpqfdpr00ctlu01du0uisuy"). NEVER an email or title — those are not deal IDs.',
                },
                content: {
                    type: 'string',
                    description: 'The content/text of the note (max 5000 characters)',
                },
            },
            required: ['dealId', 'content'],
        },
    },
    {
        name: 'update_note',
        description: 'Update the content of an existing note.',
        inputSchema: {
            type: 'object',
            properties: {
                noteId: {
                    type: 'string',
                    description: 'The ID of the note to update',
                },
                content: {
                    type: 'string',
                    description: 'The new content for the note (max 5000 characters)',
                },
            },
            required: ['noteId', 'content'],
        },
    },
    {
        name: 'delete_note',
        description: 'Delete a note from a deal.',
        inputSchema: {
            type: 'object',
            properties: {
                noteId: {
                    type: 'string',
                    description: 'The ID of the note to delete',
                },
            },
            required: ['noteId'],
        },
    },
];
/**
 * Handle note tool calls
 */
export async function handleNoteTool(toolName, args, client) {
    switch (toolName) {
        case 'create_note':
            return await createNote(client, args);
        case 'update_note':
            return await updateNote(client, args);
        case 'delete_note':
            return await deleteNote(client, args);
        default:
            throw new Error(`Unknown note tool: ${toolName}`);
    }
}
//# sourceMappingURL=notes.js.map