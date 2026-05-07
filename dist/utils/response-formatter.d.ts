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
 * Summarize a deal object for list views
 * Removes nested objects and keeps only essential fields
 */
export declare function summarizeDeal(deal: any): any;
/**
 * Summarize a deal object for detail views
 * Keeps more information than list view but simplifies nested objects
 */
export declare function summarizeDealForDetails(deal: any): any;
/**
 * Summarize a contact object for list views
 */
export declare function summarizeContact(contact: any): any;
/**
 * Detail variant for contacts: includes full schema info per field
 */
export declare function summarizeContactForDetails(contact: any): any;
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