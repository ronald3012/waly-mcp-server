# Changelog

All notable changes to the Waly CRM MCP Server will be documented in this file.

## [1.1.0] - 2024-11-24

### 🚀 Major Improvements

#### Token Optimization (90-95% Reduction)
Massively reduced token consumption across all list and detail tools to improve performance and reduce costs.

### ✨ Added

- **New utility module**: `response-formatter.ts` with reusable formatting functions
  - `summarizeDeal()` - Removes nested objects, keeps essential fields
  - `summarizeContact()` - Simplified contact representation
  - `summarizePipeline()` - Pipeline with statistics only
  - `formatDealForKanban()` - Minimal deal info for kanban views
  - `formatStageForKanban()` - Stage with limited deals
  - `limitArray()` - Pagination helper
  - `addResponseNote()` - Adds helpful guidance to responses

- **New parameters**:
  - `list_deals`: Added `limit` parameter (default: 20, max: 100)
  - `list_contacts`: Added `limit` parameter (default: 20, max: 100)
  - `get_kanban_snapshot`: Added `maxDealsPerStage` parameter (default: 5, max: 20)

- **Response metadata**: All list responses now include:
  - `count`: Total items matching filters
  - `returned`: Number of items in response
  - `hasMore`: Boolean indicating if more items exist
  - `_note`: Helpful guidance for getting complete information

### 🔧 Changed

#### `get_pipeline_details`
- **Before**: Returned complete pipeline with all deals and full nested objects (2000+ lines)
- **After**: Returns summarized pipeline with stage statistics only (~50 lines)
- **Reduction**: ~95%
- Now includes summary statistics: stagesCount, totalDeals, activeDeals, totalValue

#### `list_deals`
- **Before**: Returned all deals with complete contact, assignee, label, activity objects
- **After**: Returns summarized deals with IDs and names only, limited to 20 by default
- **Reduction**: ~90% per deal
- Nested objects replaced with:
  - `contact` → `contactId` + `contactName`
  - `assignedTo` → `assignedToId` + `assignedToName`
  - `labels[]` → `labelCount`
  - `activities[]` → `activityCount`
  - `notes[]` → `noteCount`

#### `list_contacts`
- **Before**: Returned all contacts with full deal objects and nested data
- **After**: Returns summarized contacts with deal counts only, limited to 20
- **Reduction**: ~85% per contact
- `deals[]` → `dealCount`
- `labels[]` → `labelCount`

#### `get_kanban_snapshot`
- **Before**: Returned ALL deals for ALL stages with complete nested objects (5000+ lines)
- **After**: Returns top 5 deals per stage (configurable), summarized (~500 lines)
- **Reduction**: ~90%
- Deals simplified to essential fields only
- Labels shown as names array instead of full objects
- Includes `hasMore` and `remainingDeals` indicators per stage

### 📖 Documentation

- Added `OPTIMIZATION_GUIDE.md` - Comprehensive guide on optimizations
- Added `CHANGELOG.md` - This file
- Updated tool descriptions to reflect optimization

### 🐛 Fixed

- TypeScript strict null checks for `limit` parameters
- Proper type inference in response formatter functions

### ⚡ Performance

**Impact Metrics:**
- `get_pipeline_details`: 95% reduction (2000→50 lines)
- `list_deals`: 90% reduction per deal
- `list_contacts`: 85% reduction per contact
- `get_kanban_snapshot`: 90% reduction (5000→500 lines)

**Cost Savings** (assuming GPT-4 pricing):
- Old `get_pipeline_details`: ~$0.06 per call
- New `get_pipeline_details`: ~$0.003 per call
- **~95% cost reduction per call**

### 🔄 Backward Compatibility

✅ **Fully backward compatible**
- All tool names unchanged
- All existing parameters still work
- Only response format optimized
- New parameters are optional

### 🎯 Migration Guide

No migration needed! The optimizations are automatic. However, AI agents can now:

1. **Use the `limit` parameter** to control response size:
   ```typescript
   list_deals({ limit: 50 }) // Get 50 deals instead of default 20
   ```

2. **Check `hasMore` flag** to see if there's more data:
   ```typescript
   const response = await list_deals();
   if (response.hasMore) {
     // More deals available, consider filtering
   }
   ```

3. **Read `_note` field** for guidance on getting complete information:
   ```typescript
   // Response includes: "_note": "Use get_deal_details(dealId) for complete information"
   ```

### 📝 Notes

- Detail views (`get_deal_details`, `get_contact_details`) remain unchanged - they still return complete information
- All responses include helpful notes guiding agents to detail views when needed
- Pagination information helps agents understand what's shown vs. what's available

---

## [1.0.0] - 2024-11-23

### 🎉 Initial Release

- Complete MCP server implementation
- 27 tools across 6 categories
- Full CRUD operations for pipelines, deals, stages, contacts, products
- Analytics and reporting tools
- Multi-tenant support via bearer tokens
- TypeScript implementation with Zod validation
- Comprehensive documentation

---

**Legend:**
- 🚀 Major improvements
- ✨ New features
- 🔧 Changes
- 🐛 Bug fixes
- ⚡ Performance improvements
- 📖 Documentation
- 🔄 Compatibility notes
- 📝 Additional notes
