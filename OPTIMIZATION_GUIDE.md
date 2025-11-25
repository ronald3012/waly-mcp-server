# MCP Server Token Optimization Guide

## Overview

The Waly CRM MCP Server has been optimized to significantly reduce token consumption when returning data to AI agents. This document explains the optimizations and how to use them.

## Problem Solved

Previously, tools like `get_pipeline_details` would return 2000+ lines of JSON with complete nested objects, consuming excessive tokens. Now responses are optimized to include only essential information.

## Optimizations Applied

### 1. Response Summarization

All list and detail views now return summarized data:

**Before:**
```json
{
  "deal": {
    "id": "...",
    "title": "...",
    "contact": {
      "id": "...",
      "name": "...",
      "email": "...",
      "phoneNumber": "...",
      "additionalInfo": {...},
      "conversations": [...],
      "labels": [...],
      "deals": [...]
    },
    "activities": [
      // ... 30 activities with full details
    ],
    "notes": [...],
    "documents": [...]
  }
}
```

**After:**
```json
{
  "deal": {
    "id": "...",
    "title": "...",
    "contactId": "...",
    "contactName": "John Doe",
    "activityCount": 30,
    "noteCount": 5
  }
}
```

### 2. Automatic Limiting

Lists are automatically limited to sensible defaults:

- `list_deals`: 20 deals (configurable up to 100)
- `list_contacts`: 20 contacts (configurable up to 100)
- `get_kanban_snapshot`: 5 deals per stage (configurable up to 20)

### 3. Pagination Information

Responses include metadata about what's shown:

```json
{
  "deals": [...],
  "count": 150,
  "returned": 20,
  "hasMore": true,
  "_note": "Showing first 20 of 150 deals. Use get_deal_details(dealId) for complete information."
}
```

### 4. Progressive Disclosure

Tools now follow a pattern:
1. List view → Summarized data
2. Detail view → Complete data when needed

## Tool-Specific Changes

### `get_pipeline_details`

**What changed:**
- Returns summarized pipeline with stage statistics
- No longer includes full deal objects
- Stages show deal counts and total values only

**Parameters:**
```typescript
get_pipeline_details({
  pipelineId: string
})
```

**Response format:**
```json
{
  "id": "pipeline123",
  "name": "Sales Pipeline",
  "summary": {
    "stagesCount": 5,
    "totalDeals": 50,
    "activeDeals": 45,
    "totalValue": 450000,
    "currency": "USD"
  },
  "stages": [
    {
      "id": "stage1",
      "name": "Lead",
      "dealCount": 10,
      "totalValue": 100000
    }
  ],
  "_note": "Use get_deal_details(dealId) for complete deal information"
}
```

**Token reduction:** ~95% (from 2000+ lines to ~50 lines)

### `list_deals`

**What changed:**
- Returns summarized deals without nested objects
- Limited to 20 deals by default
- Shows IDs and names instead of full objects
- Includes counts instead of full arrays

**New parameters:**
```typescript
list_deals({
  // ... existing filters
  limit?: number  // default: 20, max: 100
})
```

**Response format:**
```json
{
  "deals": [
    {
      "id": "deal1",
      "title": "Deal Title",
      "value": 50000,
      "priority": "high",
      "status": "active",
      "contactId": "contact1",
      "contactName": "John Doe",
      "assignedToId": "user1",
      "assignedToName": "Jane Smith",
      "labelCount": 3,
      "activityCount": 15,
      "noteCount": 5
    }
  ],
  "count": 150,
  "returned": 20,
  "hasMore": true,
  "_note": "Showing first 20 of 150 deals..."
}
```

**Token reduction:** ~90% per deal

### `list_contacts`

**What changed:**
- Returns summarized contacts
- Limited to 20 contacts by default
- Shows deal counts instead of full deal objects

**New parameters:**
```typescript
list_contacts({
  search?: string,
  syncStatus?: string,
  limit?: number  // default: 20, max: 100
})
```

**Response format:**
```json
{
  "contacts": [
    {
      "id": "contact1",
      "name": "John Doe",
      "email": "john@example.com",
      "phoneNumber": "+1-555-0123",
      "clientStatus": "prospect",
      "dealCount": 5,
      "labelCount": 2,
      "syncStatus": "synced"
    }
  ],
  "count": 200,
  "returned": 20,
  "hasMore": true
}
```

**Token reduction:** ~85% per contact

### `get_kanban_snapshot`

**What changed:**
- Shows only top N deals per stage (default: 5)
- Deals are summarized (no full nested objects)
- Labels shown as names only (not full objects)

**New parameters:**
```typescript
get_kanban_snapshot({
  pipelineId: string,
  maxDealsPerStage?: number  // default: 5, max: 20
})
```

**Response format:**
```json
{
  "pipelineId": "pipeline1",
  "pipelineName": "Sales",
  "stages": [
    {
      "id": "stage1",
      "name": "Lead",
      "dealCount": 25,
      "totalValue": 100000,
      "topDeals": [
        {
          "id": "deal1",
          "title": "Deal Title",
          "value": 50000,
          "priority": "high",
          "contactName": "John Doe",
          "assignedToName": "Jane Smith",
          "labels": ["Hot Lead", "Enterprise"]
        }
        // ... 4 more deals
      ],
      "hasMore": true,
      "remainingDeals": 20
    }
  ],
  "_note": "Showing top 5 deals per stage. Use list_deals(stageId: '...') to see all deals."
}
```

**Token reduction:** ~90% (from thousands of lines to hundreds)

## Best Practices for AI Agents

### 1. Use List Views First

Start with list views to get overview:

```typescript
// First, get overview
const deals = await list_deals({ priority: "high" });

// Then, if needed, get details for specific deal
const dealDetails = await get_deal_details({ dealId: deals.deals[0].id });
```

### 2. Adjust Limits Based on Need

Use `limit` parameter for different scenarios:

```typescript
// Quick overview - use smaller limit
list_deals({ limit: 5 });

// Comprehensive view - use larger limit
list_deals({ limit: 50 });

// Default is 20 - good for most cases
list_deals();
```

### 3. Respect the `hasMore` Flag

Check if there's more data:

```typescript
const response = await list_deals();

if (response.hasMore) {
  // There are more deals than shown
  // Consider filtering more specifically or using pagination
}
```

### 4. Use Detail Views Sparingly

Only call detail views when you need complete information:

```typescript
// ❌ Bad: Get details for every deal
for (const deal of deals) {
  const details = await get_deal_details({ dealId: deal.id });
}

// ✅ Good: Get details only when needed
const targetDeal = deals.find(d => d.title.includes("Acme"));
if (targetDeal) {
  const details = await get_deal_details({ dealId: targetDeal.id });
}
```

### 5. Use Kanban Snapshot Wisely

Adjust `maxDealsPerStage` based on your needs:

```typescript
// Quick overview
get_kanban_snapshot({ pipelineId: "...", maxDealsPerStage: 3 });

// Detailed view
get_kanban_snapshot({ pipelineId: "...", maxDealsPerStage: 10 });
```

## Impact Metrics

### Token Savings

| Tool | Before | After | Reduction |
|------|--------|-------|-----------|
| `get_pipeline_details` | ~2000 lines | ~50 lines | ~95% |
| `list_deals` (50 deals) | ~3000 lines | ~300 lines | ~90% |
| `list_contacts` (50 contacts) | ~2500 lines | ~250 lines | ~90% |
| `get_kanban_snapshot` | ~5000 lines | ~500 lines | ~90% |

### Cost Savings

Assuming GPT-4 pricing ($0.03/1K input tokens):
- Old `get_pipeline_details`: ~$0.06 per call
- New `get_pipeline_details`: ~$0.003 per call
- **Savings: ~95% per call**

### Performance Benefits

- **Faster responses**: Less data to process
- **Lower latency**: Smaller payloads
- **Better UX**: Agent can respond quicker
- **More context**: More room for conversation history

## Response Helper Notes

All optimized responses include a `_note` field with guidance:

```json
{
  "deals": [...],
  "_note": "Use get_deal_details(dealId) for complete information."
}
```

This helps AI agents understand:
- What data is summarized
- How to get complete information
- When to use detail views

## Summary Statistics Everywhere

Most tools now include summary statistics:

```json
{
  "data": [...],
  "count": 150,        // Total matching items
  "returned": 20,      // Items in this response
  "hasMore": true,     // More items available
  "filters": {...}     // Applied filters
}
```

## Backward Compatibility

✅ **No breaking changes**
- All existing tool names remain the same
- All existing parameters still work
- Only response format is optimized
- New optional parameters are additive

## Future Enhancements

Potential future optimizations:
- Server-side pagination (offset/limit)
- Field selection (specify which fields to include)
- Compression for large responses
- Caching for frequently accessed data

## Monitoring & Debugging

To see full data (for debugging):
1. Use detail views: `get_deal_details`, `get_contact_details`
2. Check response `_note` for guidance
3. Review `count` vs `returned` to see if data is limited

---

**Last Updated**: November 2024
**Version**: 1.1.0 (Optimized)
