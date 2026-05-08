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
export function compactFieldValues(fieldValues) {
    if (!Array.isArray(fieldValues) || fieldValues.length === 0)
        return null;
    const out = {};
    for (const fv of fieldValues) {
        const key = fv?.field?.key;
        if (!key)
            continue;
        out[key] = fv.value ?? null;
    }
    return Object.keys(out).length === 0 ? null : out;
}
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
export function mergeFieldsWithDefinitions(fieldValues, definitions) {
    const valuesByKey = new Map();
    if (Array.isArray(fieldValues)) {
        for (const fv of fieldValues) {
            const key = fv?.field?.key;
            if (key)
                valuesByKey.set(key, fv.value ?? null);
        }
    }
    const defs = Array.isArray(definitions) ? definitions : [];
    const seenKeys = new Set();
    const customFields = [];
    for (const def of defs) {
        if (!def?.key)
            continue;
        seenKeys.add(def.key);
        const value = valuesByKey.has(def.key) ? valuesByKey.get(def.key) : null;
        const entry = {
            key: def.key,
            name: def.name,
            type: def.type,
            required: !!def.required,
            options: def.options ?? null,
            value,
        };
        // Pass through the admin-defined placeholder/help text so the agent knows how to fill it
        if (def.placeholder)
            entry.placeholder = def.placeholder;
        customFields.push(entry);
    }
    // Orphans: values stored on the record whose definition was removed/renamed
    for (const [key, value] of valuesByKey.entries()) {
        if (seenKeys.has(key))
            continue;
        customFields.push({ key, name: key, type: 'unknown', required: false, options: null, value, legacy: true });
    }
    const missingRequiredFields = customFields
        .filter((f) => f.required && (f.value === null || f.value === undefined || f.value === ''))
        .map((f) => {
        const out = { key: f.key, name: f.name, type: f.type, options: f.options };
        if (f.placeholder)
            out.placeholder = f.placeholder;
        return out;
    });
    return { customFields, missingRequiredFields };
}
/**
 * Summarize a deal object for list views
 * Removes nested objects and keeps only essential fields
 */
export function summarizeDeal(deal) {
    return {
        id: deal.id,
        title: deal.title,
        value: deal.value,
        currency: deal.currency,
        priority: deal.priority,
        status: deal.status,
        stageId: deal.stageId,
        pipelineId: deal.pipelineId,
        // Simplified references (IDs only)
        contactId: deal.contactId,
        contactName: deal.contact?.name,
        assignedToId: deal.assignedToId,
        assignedToName: deal.assignedTo?.name,
        // Counts instead of full arrays
        labelCount: deal.labels?.length || 0,
        activityCount: deal._count?.activities || deal.activities?.length || 0,
        noteCount: deal._count?.notes || deal.notes?.length || 0,
        // Dates
        createdAt: deal.createdAt,
        expectedCloseAt: deal.expectedCloseAt,
        // Custom field values (compact key→value map). Null if no values.
        customFields: compactFieldValues(deal.fieldValues),
    };
}
/**
 * Summarize a deal object for detail views
 * Keeps more information than list view but simplifies nested objects.
 *
 * When `fieldDefinitions` is supplied, `customFields` lists every defined field for
 * the deal's pipeline (value = null for unfilled), and `missingRequiredFields` lists
 * required fields that are empty.
 */
export function summarizeDealForDetails(deal, fieldDefinitions) {
    const base = {
        id: deal.id,
        title: deal.title,
        description: deal.description,
        value: deal.value,
        currency: deal.currency,
        priority: deal.priority,
        status: deal.status,
        expectedCloseAt: deal.expectedCloseAt,
        closedAt: deal.closedAt,
        createdAt: deal.createdAt,
        updatedAt: deal.updatedAt,
        stage: deal.stage ? {
            id: deal.stage.id,
            name: deal.stage.name,
            description: deal.stage.description,
        } : null,
        pipeline: deal.pipeline ? {
            id: deal.pipeline.id,
            name: deal.pipeline.name,
            description: deal.pipeline.description,
        } : null,
        contact: deal.contact ? {
            id: deal.contact.id,
            name: deal.contact.name,
            email: deal.contact.email,
            phoneNumber: deal.contact.phoneNumber,
        } : null,
        assignedTo: deal.assignedTo ? {
            id: deal.assignedTo.id,
            name: deal.assignedTo.name,
            email: deal.assignedTo.email,
        } : null,
        labels: deal.labels?.map((l) => l.name) || [],
        activities: deal.activities || [],
        notes: deal.notes || [],
        documents: deal.documents || [],
    };
    if (fieldDefinitions !== undefined) {
        const merged = mergeFieldsWithDefinitions(deal.fieldValues, fieldDefinitions);
        return {
            ...base,
            customFields: merged.customFields,
            missingRequiredFields: merged.missingRequiredFields,
        };
    }
    return {
        ...base,
        customFields: Array.isArray(deal.fieldValues)
            ? deal.fieldValues.map((fv) => ({
                key: fv.field?.key,
                name: fv.field?.name,
                type: fv.field?.type,
                required: fv.field?.required ?? false,
                value: fv.value,
            }))
            : [],
    };
}
/**
 * Summarize a contact object for list views
 */
export function summarizeContact(contact) {
    return {
        id: contact.id,
        name: contact.name,
        email: contact.email,
        phoneNumber: contact.phoneNumber,
        clientStatus: contact.clientStatus,
        // Counts instead of full arrays
        dealCount: contact._count?.deals || contact.deals?.length || 0,
        labelCount: contact.labels?.length || 0,
        // Simplified sync info
        syncStatus: contact.syncStatus,
        // Custom field values (compact key→value map). Null if no values.
        customFields: compactFieldValues(contact.fieldValues),
    };
}
/**
 * Detail variant for contacts: includes full schema info per field.
 *
 * When `fieldDefinitions` is supplied, `customFields` lists EVERY defined field
 * (with value = null for those the contact hasn't filled), and `missingRequiredFields`
 * surfaces required fields that are empty so the agent can answer "what's missing?"
 * without inferring. Without definitions, falls back to listing only the fields
 * the contact already has values for.
 */
export function summarizeContactForDetails(contact, fieldDefinitions) {
    // additionalInfo can be stored either as an object or as a JSON-serialized string.
    // Normalize to an object so the agent gets a consistent shape and doesn't have to
    // know whether to JSON.parse it.
    let normalizedAdditionalInfo = contact.additionalInfo ?? null;
    if (typeof normalizedAdditionalInfo === 'string') {
        try {
            const parsed = JSON.parse(normalizedAdditionalInfo);
            if (parsed && typeof parsed === 'object')
                normalizedAdditionalInfo = parsed;
        }
        catch { /* leave as string if it's not valid JSON */ }
    }
    const base = {
        ...summarizeContact(contact),
        additionalInfo: normalizedAdditionalInfo,
        avatarUrl: contact.avatarUrl,
        identifier: contact.identifier,
        createdAt: contact.createdAt,
        deals: contact.deals?.map((d) => ({
            id: d.id,
            title: d.title,
            stageName: d.stage?.name,
            pipelineName: d.pipeline?.name,
            pipelineId: d.pipeline?.id,
            value: d.value,
        })) || [],
    };
    if (fieldDefinitions !== undefined) {
        const merged = mergeFieldsWithDefinitions(contact.fieldValues, fieldDefinitions);
        return {
            ...base,
            customFields: merged.customFields,
            missingRequiredFields: merged.missingRequiredFields,
        };
    }
    return {
        ...base,
        customFields: Array.isArray(contact.fieldValues)
            ? contact.fieldValues.map((fv) => ({
                key: fv.field?.key,
                name: fv.field?.name,
                type: fv.field?.type,
                required: fv.field?.required ?? false,
                value: fv.value,
            }))
            : [],
    };
}
/**
 * Summarize a stage object with deal statistics
 */
export function summarizeStage(stage, deals) {
    const stageDeals = deals?.filter(d => d.stageId === stage.id) || [];
    return {
        id: stage.id,
        name: stage.name,
        description: stage.description,
        color: stage.color,
        order: stage.order,
        // Statistics
        dealCount: stageDeals.length,
        totalValue: stageDeals.reduce((sum, d) => sum + (d.value || 0), 0),
    };
}
/**
 * Summarize a stage for create/update responses
 * Minimal format without deal statistics
 */
export function summarizeStageForResponse(stage) {
    return {
        id: stage.id,
        name: stage.name,
        description: stage.description,
        color: stage.color,
        order: stage.order,
        pipelineId: stage.pipelineId,
    };
}
/**
 * Summarize a pipeline with basic stats
 */
export function summarizePipeline(pipeline) {
    const deals = pipeline.deals || [];
    const stages = pipeline.stages || [];
    return {
        id: pipeline.id,
        name: pipeline.name,
        description: pipeline.description,
        color: pipeline.color,
        isActive: pipeline.isActive,
        // Summary statistics
        summary: {
            stagesCount: stages.length,
            totalDeals: deals.length,
            activeDeals: deals.filter((d) => d.status === 'active').length,
            totalValue: deals.reduce((sum, d) => sum + (d.value || 0), 0),
            currency: deals[0]?.currency || 'USD',
        },
        // Simplified stages (no nested deals)
        stages: stages.map((s) => summarizeStage(s, deals)),
    };
}
/**
 * Summarize a pipeline for list views
 * Ultra-minimal format with only essential information
 */
export function summarizePipelineForList(pipeline) {
    return {
        id: pipeline.id,
        name: pipeline.name,
        description: pipeline.description,
        // Useful statistics
        stageCount: pipeline.stages?.length || pipeline._count?.stages || 0,
        dealCount: pipeline._count?.deals || 0,
        createdAt: pipeline.createdAt,
    };
}
/**
 * Get top N items from an array
 */
export function limitArray(array, limit = 10) {
    return array.slice(0, limit);
}
/**
 * Format a deal for kanban view (minimal info)
 */
export function formatDealForKanban(deal) {
    return {
        id: deal.id,
        title: deal.title,
        value: deal.value,
        currency: deal.currency,
        priority: deal.priority,
        // Only contact name, not full object
        contactName: deal.contact?.name,
        contactId: deal.contactId,
        // Only assignee name, not full object
        assignedToName: deal.assignedTo?.name,
        assignedToId: deal.assignedToId,
        // Label names only, not full objects
        labels: deal.labels?.map((l) => l.name) || [],
        // No activities, notes, documents
    };
}
/**
 * Format stage for kanban with summarized deals
 */
export function formatStageForKanban(stage, deals, maxDeals = 5) {
    const stageDeals = deals.filter(d => d.stageId === stage.id);
    const topDeals = limitArray(stageDeals, maxDeals);
    return {
        id: stage.id,
        name: stage.name,
        color: stage.color,
        order: stage.order,
        // Statistics
        dealCount: stageDeals.length,
        totalValue: stageDeals.reduce((sum, d) => sum + (d.value || 0), 0),
        // Only top N deals (simplified)
        topDeals: topDeals.map(formatDealForKanban),
        // Indicator if there are more
        hasMore: stageDeals.length > maxDeals,
        remainingDeals: Math.max(0, stageDeals.length - maxDeals),
    };
}
/**
 * Create a pagination info object
 */
export function createPaginationInfo(total, limit, offset = 0) {
    return {
        total,
        limit,
        offset,
        returned: Math.min(limit, total - offset),
        hasMore: offset + limit < total,
    };
}
/**
 * Add helpful notes to responses
 */
export function addResponseNote(data, note) {
    return {
        ...data,
        _note: note,
    };
}
/**
 * Format product for minimal display
 */
export function summarizeProduct(product) {
    return {
        id: product.id,
        name: product.name,
        sku: product.sku,
        price: product.price,
        currency: product.currency,
        isActive: product.isActive,
        categoryId: product.categoryId,
        // AI analysis status without full analysis
        hasAiAnalysis: !!product.aiAnalysis,
        aiAnalysisStatus: product.aiAnalysisStatus,
    };
}
/**
 * Summarize a product for list views
 * Ultra-minimal format with only essential information
 */
export function summarizeProductForList(product) {
    return {
        id: product.id,
        name: product.name,
        sku: product.sku,
        price: product.price,
        currency: product.currency,
        isActive: product.isActive,
        categoryId: product.categoryId,
        // AI analysis status (not full JSON)
        hasAiAnalysis: !!product.aiAnalysis,
        aiAnalysisStatus: product.aiAnalysisStatus,
        createdAt: product.createdAt,
    };
}
/**
 * Summarize a product category for list views
 */
export function summarizeCategory(category) {
    return {
        id: category.id,
        name: category.name,
        description: category.description,
        productCount: category._count?.products || category.products?.length || 0,
    };
}
//# sourceMappingURL=response-formatter.js.map