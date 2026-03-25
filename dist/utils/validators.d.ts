/**
 * Validation utilities for MCP tool parameters
 */
import { z } from 'zod';
/**
 * Common validators
 */
export declare const validators: {
    id: z.ZodString;
    optionalId: z.ZodOptional<z.ZodString>;
    limit: z.ZodOptional<z.ZodNumber>;
    offset: z.ZodOptional<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
    pipelineId: z.ZodString;
    pipelineName: z.ZodString;
    pipelineColor: z.ZodOptional<z.ZodString>;
    stageId: z.ZodString;
    stageName: z.ZodString;
    stageOrder: z.ZodNumber;
    stageColor: z.ZodOptional<z.ZodString>;
    dealId: z.ZodString;
    dealTitle: z.ZodString;
    dealValue: z.ZodOptional<z.ZodNumber>;
    dealCurrency: z.ZodOptional<z.ZodString>;
    dealPriority: z.ZodOptional<z.ZodEnum<["low", "medium", "high"]>>;
    dealStatus: z.ZodOptional<z.ZodEnum<["active", "won", "lost"]>>;
    dealPriorities: z.ZodOptional<z.ZodString>;
    contactId: z.ZodString;
    contactName: z.ZodString;
    contactEmail: z.ZodOptional<z.ZodString>;
    contactPhone: z.ZodOptional<z.ZodString>;
    contactStatus: z.ZodOptional<z.ZodEnum<["prospect", "client", "inactive"]>>;
    productId: z.ZodString;
    productName: z.ZodString;
    productPrice: z.ZodOptional<z.ZodNumber>;
    productSku: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodOptional<z.ZodString>;
    labelIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    labelId: z.ZodString;
    labelName: z.ZodString;
    labelColor: z.ZodString;
    labelType: z.ZodEnum<["deal", "contact"]>;
    assignedToId: z.ZodOptional<z.ZodString>;
    dateString: z.ZodOptional<z.ZodString>;
    noteId: z.ZodString;
    noteContent: z.ZodString;
    eventId: z.ZodString;
    eventTitle: z.ZodString;
    eventDate: z.ZodString;
    eventColor: z.ZodOptional<z.ZodString>;
};
/**
 * Validate tool arguments against a schema
 */
export declare function validateArgs<T>(schema: z.ZodSchema<T>, args: unknown): T;
//# sourceMappingURL=validators.d.ts.map