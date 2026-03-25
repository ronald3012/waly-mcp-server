/**
 * Validation utilities for MCP tool parameters
 */
import { z } from 'zod';
/**
 * Common validators
 */
export const validators = {
    // IDs
    id: z.string().min(1, 'ID is required'),
    optionalId: z.string().optional(),
    // Pagination
    limit: z.number().int().min(1).max(100).optional(),
    offset: z.number().int().min(0).optional(),
    // Search
    search: z.string().optional(),
    // Pipeline
    pipelineId: z.string().min(1, 'Pipeline ID is required'),
    pipelineName: z.string().min(1, 'Pipeline name is required'),
    pipelineColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
    // Stage
    stageId: z.string().min(1, 'Stage ID is required'),
    stageName: z.string().min(1, 'Stage name is required'),
    stageOrder: z.number().int().min(0),
    stageColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
    // Deal
    dealId: z.string().min(1, 'Deal ID is required'),
    dealTitle: z.string().min(1, 'Deal title is required'),
    dealValue: z.number().min(0).optional(),
    dealCurrency: z.string().length(3).optional(), // USD, EUR, etc.
    dealPriority: z.enum(['low', 'medium', 'high']).optional(),
    dealStatus: z.enum(['active', 'won', 'lost']).optional(),
    dealPriorities: z.string().optional(), // Comma-separated for filtering
    // Contact
    contactId: z.string().min(1, 'Contact ID is required'),
    contactName: z.string().min(1, 'Contact name is required'),
    contactEmail: z.string().email().optional(),
    contactPhone: z.string().optional(),
    contactStatus: z.enum(['prospect', 'client', 'inactive']).optional(),
    // Product
    productId: z.string().min(1, 'Product ID is required'),
    productName: z.string().min(1, 'Product name is required'),
    productPrice: z.number().min(0).optional(),
    productSku: z.string().optional(),
    categoryId: z.string().optional(),
    // Labels
    labelIds: z.array(z.string()).optional(),
    labelId: z.string().min(1, 'Label ID is required'),
    labelName: z.string().min(1, 'Label name is required').max(50, 'Label name is too long'),
    labelColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be in hex format (e.g., #FF0000)'),
    labelType: z.enum(['deal', 'contact'], { required_error: 'Label type is required' }),
    // User
    assignedToId: z.string().optional(),
    // Dates
    dateString: z.string().optional(), // ISO date string
    // Notes
    noteId: z.string().min(1, 'Note ID is required'),
    noteContent: z.string().min(1, 'Note content is required').max(5000, 'Note content is too long'),
    // Calendar Events
    eventId: z.string().min(1, 'Event ID is required'),
    eventTitle: z.string().min(1, 'Event title is required').max(200, 'Event title is too long'),
    eventDate: z.string().datetime('Invalid date format. Use ISO 8601 format (e.g., 2024-01-01T10:00:00Z)'),
    eventColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be in hex format (e.g., #036658)').optional(),
};
/**
 * Validate tool arguments against a schema
 */
export function validateArgs(schema, args) {
    try {
        return schema.parse(args);
    }
    catch (error) {
        if (error instanceof z.ZodError) {
            const messages = error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
            throw new Error(`Validation error: ${messages.join(', ')}`);
        }
        throw error;
    }
}
//# sourceMappingURL=validators.js.map