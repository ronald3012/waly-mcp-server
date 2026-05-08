/**
 * Response Formatting Utilities
 *
 * Utilities to format and summarize API responses to reduce token consumption
 * while maintaining necessary information for AI agents.
 */
/**
 * Compact a deal/contact `fieldValues` array (from Prisma include) into a flat
 * `{ [key]: value }` map keyed by the field's technical key. Returns null when empty.
 */
export declare function compactFieldValues(fieldValues: any): Record<string, string | null> | null;
/**
 * Merge a record's `fieldValues` (the values stored on this contact/deal) with the
 * field definitions configured at the workspace/pipeline level.
 *
 * Returns:
 *   - `customFields`: every defined field with `{key, name, type, required, options, value}`,
 *     where `value` is null if the record doesn't have it filled. Plus any orphan values
 *     on the record that no longer match a definition (`legacy: true`).
 *   - `missingRequiredFields`: a quick list of required fields with empty/null value, so the
 *     agent can answer "what's missing?" without re-iterating the full list.
 */
export declare function mergeFieldsWithDefinitions(fieldValues: any, definitions: any[]): {
    customFields: any[];
    missingRequiredFields: any[];
};
/**
 * Summarize a deal object for list views
 * Removes nested objects and keeps only essential fields
 */
export declare function summarizeDeal(deal: any): any;
/**
 * Summarize a deal object for detail views
 * Keeps more information than list view but simplifies nested objects.
 *
 * When `fieldDefinitions` is supplied, `customFields` lists every defined field for
 * the deal's pipeline (value = null for unfilled), and `missingRequiredFields` lists
 * required fields that are empty.
 */
export declare function summarizeDealForDetails(deal: any, fieldDefinitions?: any[]): any;
/**
 * Summarize a contact object for list views
 */
export declare function summarizeContact(contact: any): any;
/**
 * Detail variant for contacts: includes full schema info per field.
 *
 * When `fieldDefinitions` is supplied, `customFields` lists EVERY defined field
 * (with value = null for those the contact hasn't filled), and `missingRequiredFields`
 * surfaces required fields that are empty so the agent can answer "what's missing?"
 * without inferring. Without definitions, falls back to listing only the fields
 * the contact already has values for.
 */
export declare function summarizeContactForDetails(contact: any, fieldDefinitions?: any[]): any;
/**
 * Summarize a stage object with deal statistics
 */
export declare function summarizeStage(stage: any, deals?: any[]): any;
/**
 * Summarize a stage for create/update responses
 * Minimal format without deal statistics
 */
export declare function summarizeStageForResponse(stage: any): any;
/**
 * Summarize a pipeline with basic stats
 */
export declare function summarizePipeline(pipeline: any): any;
/**
 * Summarize a pipeline for list views
 * Ultra-minimal format with only essential information
 */
export declare function summarizePipelineForList(pipeline: any): any;
/**
 * Get top N items from an array
 */
export declare function limitArray<T>(array: T[], limit?: number): T[];
/**
 * Format a deal for kanban view (minimal info)
 */
export declare function formatDealForKanban(deal: any): any;
/**
 * Format stage for kanban with summarized deals
 */
export declare function formatStageForKanban(stage: any, deals: any[], maxDeals?: number): any;
/**
 * Create a pagination info object
 */
export declare function createPaginationInfo(total: number, limit: number, offset?: number): {
    total: number;
    limit: number;
    offset: number;
    returned: number;
    hasMore: boolean;
};
/**
 * Add helpful notes to responses
 */
export declare function addResponseNote(data: any, note: string): any;
/**
 * Format product for minimal display
 */
export declare function summarizeProduct(product: any): any;
/**
 * Summarize a product for list views
 * Ultra-minimal format with only essential information
 */
export declare function summarizeProductForList(product: any): any;
/**
 * Summarize a product category for list views
 */
export declare function summarizeCategory(category: any): any;
//# sourceMappingURL=response-formatter.d.ts.map