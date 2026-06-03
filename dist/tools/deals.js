/**
 * Deal Management Tools
 *
 * Tools for managing deals (opportunities) in Waly CRM
 */
import { z } from 'zod';
import { validators, validateArgs } from '../utils/validators.js';
import { summarizeDeal, summarizeDealForDetails, limitArray, addResponseNote } from '../utils/response-formatter.js';
import { getPipelineFields } from '../utils/field-schema-cache.js';
import { routeDealInput, buildRoutingErrorMessage } from '../utils/auto-router.js';
/**
 * List deals with optional filters
 * Returns summarized deals to reduce token consumption
 */
export async function listDeals(client, args = {}) {
    const schema = z.object({
        pipelineId: validators.pipelineId, // Required to avoid overload
        stageId: validators.stageId.optional(),
        labelId: validators.optionalId,
        assignedToId: validators.assignedToId,
        priority: validators.dealPriorities,
        search: validators.search,
        limit: z.number().int().min(1).max(100).optional().default(20), // Limit results
    });
    const filters = validateArgs(schema, args);
    // Build query params
    const params = {};
    if (filters.pipelineId)
        params.pipelineId = filters.pipelineId;
    if (filters.stageId)
        params.stageId = filters.stageId;
    if (filters.labelId)
        params.labelId = filters.labelId;
    if (filters.assignedToId)
        params.assignedToId = filters.assignedToId;
    if (filters.priority)
        params.priority = filters.priority;
    if (filters.search)
        params.search = filters.search;
    const response = await client.get('/deals', params);
    if (!response.success) {
        throw new Error(`Failed to list deals: ${response.error}`);
    }
    const allDeals = response.data || [];
    const limit = filters.limit || 20;
    const limitedDeals = limitArray(allDeals, limit);
    // Summarize each deal to reduce token usage
    const summarizedDeals = limitedDeals.map(summarizeDeal);
    return addResponseNote({
        deals: summarizedDeals,
        count: allDeals.length,
        returned: summarizedDeals.length,
        hasMore: allDeals.length > limit,
        filters: filters,
    }, allDeals.length > limit
        ? `Showing first ${limit} of ${allDeals.length} deals. Use get_deal_details(dealId) for complete information.`
        : 'Use get_deal_details(dealId) for complete information about a specific deal.');
}
/**
 * Get detailed information about a specific deal
 */
export async function getDealDetails(client, args) {
    const schema = z.object({
        dealId: validators.dealId,
    });
    const { dealId } = validateArgs(schema, args);
    const dealRes = await client.get(`/deals/${dealId}`);
    if (!dealRes.success) {
        throw new Error(`Failed to get deal details: ${dealRes.error}`);
    }
    // Pipeline-scoped custom fields: fetch the schema for this deal's pipeline so the
    // response can list every defined field (filled or empty) plus missingRequiredFields.
    // Falls back to the legacy "only filled fields" view if pipelineId or the call is missing.
    const pipelineId = dealRes.data?.pipeline?.id || dealRes.data?.pipelineId;
    // Schema goes through the cache (5 min TTL) so reads stay cheap.
    const fieldDefinitions = pipelineId ? await getPipelineFields(client, pipelineId) : undefined;
    return summarizeDealForDetails(dealRes.data, fieldDefinitions);
}
/**
 * Create a new deal.
 *
 * Accepts a flat `data` object: pass any field (native or pipeline-scoped custom)
 * as a top-level key. The MCP fetches the pipeline's field schema and routes
 * each key to the right place. `pipelineId` and `stageId` are required at the
 * native level so we know which schema to load.
 *
 * Note: deals don't have an `additionalInfo` bucket like contacts. Any key that
 * isn't a native deal field nor a defined custom field for the pipeline is
 * surfaced as an error (the API would silently ignore it otherwise).
 */
export async function createDeal(client, args) {
    const schema = z.object({
        data: z.record(z.any()),
    });
    const { data } = validateArgs(schema, args);
    const pipelineId = data.pipelineId;
    if (!pipelineId || typeof pipelineId !== 'string') {
        return { success: false, error: "Field 'pipelineId' is required to know which pipeline schema to use." };
    }
    if (!data.title || typeof data.title !== 'string' || !data.title.trim()) {
        return { success: false, error: "Field 'title' is required and must be a non-empty string." };
    }
    // stageId is optional: if missing, default to the first stage of the pipeline (order=0).
    // The agent shouldn't have to know stage IDs to register a new deal.
    if (!data.stageId || typeof data.stageId !== 'string') {
        const pipelineRes = await client.get(`/pipelines/${pipelineId}`);
        if (!pipelineRes.success) {
            return { success: false, error: `Could not load pipeline to pick default stage: ${pipelineRes.error}` };
        }
        const stages = (pipelineRes.data?.stages || []);
        const firstStage = stages.slice().sort((a, b) => a.order - b.order)[0];
        if (!firstStage) {
            return { success: false, error: `Pipeline ${pipelineId} has no stages — cannot create a deal.` };
        }
        data.stageId = firstStage.id;
    }
    const definitions = await getPipelineFields(client, pipelineId);
    const routed = routeDealInput(data, definitions, { isCreate: true });
    const errMsg = buildRoutingErrorMessage(routed);
    if (errMsg) {
        return { success: false, error: errMsg };
    }
    const payload = { ...routed.native };
    if (routed.native.value === undefined)
        payload.value = 0;
    if (routed.native.currency === undefined)
        payload.currency = 'USD';
    if (routed.native.priority === undefined)
        payload.priority = 'medium';
    if (Object.keys(routed.fieldValues).length > 0)
        payload.fieldValues = routed.fieldValues;
    const response = await client.post('/deals', payload);
    if (!response.success) {
        if (response.status === 402) {
            return { success: false, error: `Deal limit reached: ${response.error}` };
        }
        return { success: false, error: `CRM API rejected create_deal: ${response.error}`, payload };
    }
    const newDealId = response.data?.id;
    return {
        success: true,
        dealId: newDealId,
        deal: summarizeDeal(response.data),
        message: `Deal "${data.title}" created. Use dealId="${newDealId}" for create_note, move_deal_to_stage and other follow-up calls.`,
        routedSummary: routed.routedSummary,
    };
}
/**
 * Update an existing deal.
 *
 * Accepts a flat `data` object — same routing rules as create_deal. If the deal
 * lives in a pipeline with custom fields, you can include any of those keys
 * directly in `data`; the MCP routes them to `fieldValues`.
 */
export async function updateDeal(client, args) {
    const schema = z.object({
        dealId: validators.dealId,
        data: z.record(z.any()),
    });
    const { dealId, data } = validateArgs(schema, args);
    // Resolve the deal's pipeline so we know which schema to use.
    // We look it up cheaply via the deals endpoint — only fetching to learn the pipelineId.
    let pipelineId = typeof data.pipelineId === 'string' ? data.pipelineId : undefined;
    if (!pipelineId) {
        const dealRes = await client.get(`/deals/${dealId}`);
        if (!dealRes.success) {
            return { success: false, error: `Deal not found or unreadable: ${dealRes.error}` };
        }
        pipelineId = dealRes.data?.pipeline?.id || dealRes.data?.pipelineId;
    }
    const definitions = pipelineId ? await getPipelineFields(client, pipelineId) : [];
    const routed = routeDealInput(data, definitions, { isCreate: false });
    const errMsg = buildRoutingErrorMessage(routed);
    if (errMsg) {
        return { success: false, error: errMsg };
    }
    const payload = { ...routed.native };
    if (Object.keys(routed.fieldValues).length > 0)
        payload.fieldValues = routed.fieldValues;
    if (Object.keys(payload).length === 0) {
        return { success: false, error: 'No fields to update — `data` was empty.' };
    }
    const response = await client.put(`/deals/${dealId}`, payload);
    if (!response.success) {
        return { success: false, error: `CRM API rejected update_deal: ${response.error}`, payload };
    }
    return {
        success: true,
        deal: summarizeDeal(response.data),
        message: 'Deal updated successfully',
        routedSummary: routed.routedSummary,
        next_steps: ['Call get_deal_details(dealId) to verify the updated state.'],
    };
}
/**
 * Move a deal to a different stage
 */
export async function moveDealToStage(client, args) {
    const schema = z.object({
        dealId: validators.dealId,
        stageId: validators.stageId,
    });
    const { dealId, stageId } = validateArgs(schema, args);
    const response = await client.put(`/deals/${dealId}`, { stageId });
    if (!response.success) {
        throw new Error(`Failed to move deal: ${response.error}`);
    }
    // Return summarized deal to reduce token usage
    return addResponseNote({
        success: true,
        deal: summarizeDeal(response.data),
        message: `Deal moved to new stage successfully`,
    }, 'Use get_deal_details(dealId) for complete deal information.');
}
/**
 * Delete a deal
 */
export async function deleteDeal(client, args) {
    const schema = z.object({
        dealId: validators.dealId,
    });
    const { dealId } = validateArgs(schema, args);
    const response = await client.delete(`/deals/${dealId}`);
    if (!response.success) {
        throw new Error(`Failed to delete deal: ${response.error}`);
    }
    return {
        success: true,
        message: `Deal deleted successfully`,
    };
}
/**
 * Get activity timeline for a deal
 */
export async function getDealActivities(client, args) {
    const schema = z.object({
        dealId: validators.dealId,
    });
    const { dealId } = validateArgs(schema, args);
    // Get full deal details which includes activities
    const response = await client.get(`/deals/${dealId}`);
    if (!response.success) {
        throw new Error(`Failed to get deal activities: ${response.error}`);
    }
    return {
        activities: response.data?.activities || [],
        count: response.data?.activities?.length || 0,
    };
}
/**
 * MCP Tool definitions for deals
 */
export const dealTools = [
    {
        name: 'list_deals',
        description: 'List deals for a specific pipeline with optional filters. Can filter by stage, label, assignee, priority, and search text.',
        inputSchema: {
            type: 'object',
            properties: {
                pipelineId: {
                    type: 'string',
                    description: 'Pipeline ID (required to avoid overload)',
                },
                stageId: {
                    type: 'string',
                    description: 'Filter by stage ID',
                },
                labelId: {
                    type: 'string',
                    description: 'Filter by label ID',
                },
                assignedToId: {
                    type: 'string',
                    description: 'Filter by assigned user ID (use "unassigned" for unassigned deals)',
                },
                priority: {
                    type: 'string',
                    description: 'Filter by priority (comma-separated: low,medium,high)',
                },
                search: {
                    type: 'string',
                    description: 'Search in deal title and description',
                },
            },
            required: ['pipelineId'],
        },
    },
    {
        name: 'get_deal_details',
        description: 'Get complete details about a specific deal including activities, notes, documents, contact information, and the full schema of custom fields for this deal\'s pipeline. ' +
            'The response\'s `customFields` lists EVERY custom field defined for the pipeline (filled or empty, value=null when not set), ' +
            'and `missingRequiredFields` lists the required ones with empty values. ' +
            'Use this to answer "what info is missing on deal X" — the schema is embedded in the response.',
        inputSchema: {
            type: 'object',
            properties: {
                dealId: {
                    type: 'string',
                    description: 'The ID of the deal to retrieve',
                },
            },
            required: ['dealId'],
        },
    },
    {
        name: 'create_deal',
        description: 'Create a new deal. Pass a single flat `data` object — mix native deal fields and pipeline-scoped custom fields freely. ' +
            'Native: title (required), pipelineId (required), stageId (optional — defaults to the first stage of the pipeline), description, value (default 0), currency (default USD), priority (low|medium|high, default medium), contactId, assignedToId, labelIds, expectedCloseAt. ' +
            'Custom keys: any field configured for the pipeline. The MCP fetches the pipeline schema and routes each key to the right place. ' +
            'Note: deals do NOT have a free-form additionalInfo bucket. Unknown keys produce an error. ' +
            'Example: {"data": {"title": "Polaris venta", "pipelineId": "abc", "contactId": "xyz", "tipo_de_propiedad": "Casa", "habitaciones": 3}}',
        inputSchema: {
            type: 'object',
            properties: {
                data: {
                    type: 'object',
                    description: 'Flat object with all deal fields you want to set. Required: title, pipelineId. Optional: stageId (defaults to the pipeline\'s first stage).',
                    additionalProperties: true,
                },
            },
            required: ['data'],
        },
    },
    {
        name: 'update_deal',
        description: 'Update an existing deal. Pass a flat `data` object — only include keys to change. ' +
            'Same routing as create_deal. To move stages, include `stageId` in `data`. To mark won/lost, include `status: "won"|"lost"`. ' +
            'Send "" or null on a key to clear that value. Custom-field keys are routed automatically based on the deal\'s pipeline schema. ' +
            '⚠ `dealId` MUST be the CUID returned by register_lead, list_deals or get_deal_details (a string like "cmpqfdpr00ctlu01du0uisuy"). ' +
            'NEVER pass an email, a contact name, or the deal title as dealId — those are NOT IDs and will fail silently. ' +
            'Example: {"dealId": "cmpqfdpr00ctlu01du0uisuy", "data": {"forma_de_pago": "Financiamiento", "esta_precalificado": true}}',
        inputSchema: {
            type: 'object',
            properties: {
                dealId: {
                    type: 'string',
                    description: 'The CUID of the deal (e.g. "cmpqfdpr00ctlu01du0uisuy"). NEVER an email or title — those are not deal IDs.',
                },
                data: {
                    type: 'object',
                    description: 'Flat object with the fields to change.',
                    additionalProperties: true,
                },
            },
            required: ['dealId', 'data'],
        },
    },
    {
        name: 'move_deal_to_stage',
        description: 'Move a deal to a different stage. Creates an activity record automatically.',
        inputSchema: {
            type: 'object',
            properties: {
                dealId: {
                    type: 'string',
                    description: 'The ID of the deal to move',
                },
                stageId: {
                    type: 'string',
                    description: 'The ID of the destination stage',
                },
            },
            required: ['dealId', 'stageId'],
        },
    },
    {
        name: 'delete_deal',
        description: 'Delete a deal. WARNING: This will also delete all activities, notes, and documents.',
        inputSchema: {
            type: 'object',
            properties: {
                dealId: {
                    type: 'string',
                    description: 'The ID of the deal to delete',
                },
            },
            required: ['dealId'],
        },
    },
    {
        name: 'list_recently_changed_deals',
        description: 'Returns deals from a pipeline whose `updatedAt` falls within the last N minutes (any field change, stage move, note added, priority adjusted). ' +
            'Designed for background reconcilers and change-watchers: instead of scanning every deal on every cycle, fetch only the deltas since your last check. ' +
            'If the response is empty, the pipeline had no activity in that window — the caller should skip work for this cycle. ' +
            'Example: list_recently_changed_deals({"pipelineId": "abc", "withinMinutes": 35, "stageIds": ["s1","s2","s3"]}).',
        inputSchema: {
            type: 'object',
            properties: {
                pipelineId: {
                    type: 'string',
                    description: 'Pipeline ID (required).',
                },
                withinMinutes: {
                    type: 'number',
                    description: 'How far back to look, in minutes. Default 30. Max 1440 (24h).',
                },
                stageIds: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Optional. Restrict the search to specific stage IDs. If omitted, all stages of the pipeline are considered.',
                },
            },
            required: ['pipelineId'],
        },
    },
    {
        name: 'get_deal_activities',
        description: 'Get the activity timeline for a deal (stage changes, updates, etc.)',
        inputSchema: {
            type: 'object',
            properties: {
                dealId: {
                    type: 'string',
                    description: 'The ID of the deal',
                },
            },
            required: ['dealId'],
        },
    },
];
/**
 * List deals from a pipeline that had activity (any field change, stage move,
 * note added, priority adjusted) within the last N minutes. Filter applies on
 * `deal.updatedAt`.
 *
 * Designed for background reconcilers and change-watchers that should react
 * only to recent deltas instead of re-scanning the entire pipeline on every
 * cycle. If the response is empty, the caller can safely skip work for this
 * cycle.
 */
export async function listRecentlyChangedDeals(client, args) {
    const schema = z.object({
        pipelineId: validators.pipelineId,
        withinMinutes: z.number().int().min(1).max(1440).optional().default(30),
        stageIds: z.array(z.string()).optional(),
    });
    const parsed = validateArgs(schema, args);
    const { pipelineId, stageIds } = parsed;
    const withinMinutes = parsed.withinMinutes ?? 30;
    const cutoff = Date.now() - withinMinutes * 60_000;
    const cutoffIso = new Date(cutoff).toISOString();
    // If stageIds are provided, query each stage independently to avoid silent
    // pagination cliffs from a single broader call. Otherwise one wide call.
    let rawDeals = [];
    if (stageIds && stageIds.length > 0) {
        const seen = new Set();
        for (const stageId of stageIds) {
            const r = await client.get('/deals', { pipelineId, stageId });
            if (!r.success)
                throw new Error(`Failed to list deals for stageId=${stageId}: ${r.error}`);
            for (const d of (r.data || [])) {
                if (d?.id && !seen.has(d.id)) {
                    seen.add(d.id);
                    rawDeals.push(d);
                }
            }
        }
    }
    else {
        const r = await client.get('/deals', { pipelineId });
        if (!r.success)
            throw new Error(`Failed to list deals: ${r.error}`);
        rawDeals = r.data || [];
    }
    const recent = rawDeals.filter((d) => {
        if (!d?.updatedAt)
            return false;
        return new Date(d.updatedAt).getTime() >= cutoff;
    });
    const summarized = recent.map((d) => ({
        ...summarizeDeal(d),
        updatedAt: d.updatedAt,
    }));
    summarized.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    return addResponseNote({
        deals: summarized,
        count: summarized.length,
        withinMinutes,
        changedSince: cutoffIso,
        pipelineId,
        stageIds: stageIds ?? null,
    }, summarized.length === 0
        ? `No deals had activity in the last ${withinMinutes} minutes. Pipeline is stable for this window — safe to skip work for this cycle.`
        : `${summarized.length} deal(s) had activity since ${cutoffIso}. Use get_deal_details(dealId) for full state including notes, customFields, and activities.`);
}
/**
 * List the custom field definitions configured for a pipeline (read-only).
 * The agent uses this to know which keys, types, and options exist before populating fieldValues.
 */
export async function listPipelineFields(client, args) {
    const schema = z.object({ pipelineId: validators.pipelineId });
    const { pipelineId } = validateArgs(schema, args);
    const response = await client.get(`/pipelines/${pipelineId}/fields`);
    if (!response.success) {
        throw new Error(`Failed to list pipeline fields: ${response.error}`);
    }
    const fields = (response.data || []).map((f) => ({
        key: f.key,
        name: f.name,
        type: f.type,
        options: f.options ?? null,
        placeholder: f.placeholder ?? null,
        required: !!f.required,
        order: f.order,
    }));
    return {
        success: true,
        pipelineId,
        fields,
        note: 'Use the `key` of each field as the property name in `fieldValues` when calling create_deal or update_deal. ' +
            'For type=select, the value must match one of the strings in `options`. For boolean, use true/false. For date, use ISO 8601 (YYYY-MM-DD).',
    };
}
/**
 * Handle deal tool calls
 */
export async function handleDealTool(toolName, args, client) {
    switch (toolName) {
        case 'list_deals':
            return await listDeals(client, args);
        case 'get_deal_details':
            return await getDealDetails(client, args);
        case 'create_deal':
            return await createDeal(client, args);
        case 'update_deal':
            return await updateDeal(client, args);
        case 'move_deal_to_stage':
            return await moveDealToStage(client, args);
        case 'delete_deal':
            return await deleteDeal(client, args);
        case 'get_deal_activities':
            return await getDealActivities(client, args);
        case 'list_pipeline_fields':
            return await listPipelineFields(client, args);
        case 'list_recently_changed_deals':
            return await listRecentlyChangedDeals(client, args);
        default:
            throw new Error(`Unknown deal tool: ${toolName}`);
    }
}
//# sourceMappingURL=deals.js.map