# Waly CRM MCP Server - Live Validation

This directory contains the live validation script for testing all 27 MCP tools against the real Waly CRM API.

## Overview

The validation script tests:
- ✅ All 27 MCP tools across 6 categories
- ✅ Real API calls with actual data
- ✅ Bug fixes and optimizations
- ✅ Automatic resource cleanup

## Usage

### Option 1: Using .env File (Recommended)

Create or edit the `.env` file in the `waly-mcp-server` directory:

```bash
# .env
CRM_API_URL=http://localhost:3001/api
CHATWOOT_TOKEN=your-bearer-token-here
```

Then run:
```bash
npm run validate
```

The script will automatically load these values from the `.env` file.

### Option 2: Environment Variable

```bash
export CHATWOOT_TOKEN="your-bearer-token-here"
export CRM_API_URL="http://localhost:3001/api"
npm run validate
```

### Option 3: CLI Argument

```bash
npm run validate -- --token=your-bearer-token-here
```

Note: For API URL, you must use `.env` file or environment variable.

### Option 4: Interactive Prompt

```bash
npm run validate
# You'll be prompted to enter your token
```

## Options

- `--no-cleanup` - Skip cleanup of test resources (useful for debugging)

```bash
npm run validate -- --no-cleanup
```

## What It Tests

### 1. Pipeline Tools (5 tools)
- `list_pipelines` - List all pipelines
- `get_pipeline_details` - Get detailed pipeline info
- `get_pipeline_statistics` - Get pipeline statistics
- `create_pipeline` - Create a new test pipeline
- `update_pipeline` - Update the test pipeline

### 2. Deal Tools (7 tools)
- `list_deals` - ✨ Validates pipelineId is REQUIRED
- `get_deal_details` - ✨ Validates response optimization (simplified nested objects)
- `create_deal` - Create a test deal
- `update_deal` - Update the test deal
- `move_deal_to_stage` - Move deal to another stage
- `get_deal_activities` - Get deal activity timeline
- `delete_deal` - Delete the test deal

### 3. Stage Tools (4 tools)
- `list_stages` - List stages for a pipeline
- `create_stage` - Create a test stage
- `update_stage` - Update the test stage
- `delete_stage` - Delete the test stage

### 4. Contact Tools (5 tools)
- `list_contacts` - ✨ Validates array.slice fix
- `get_contact_details` - Get detailed contact info
- `create_contact` - Create a test contact
- `update_contact` - Update the test contact
- `search_contacts` - ✨ Validates array.slice fix in search

### 5. Product Tools (4 tools)
- `list_products` - List all products
- `list_product_categories` - List all categories
- `create_product_category` - Create a test category
- `create_product` - Create a test product

### 6. Analytics Tools (2 tools)
- `get_pipeline_analytics` - Get pipeline analytics
- `get_organization_analytics` - Get organization analytics

## Validations

The script performs specific validations for recent bug fixes:

### ✅ array.slice Fix (Contacts)
Validates that `list_contacts` and `search_contacts` correctly handle the API response structure:
```typescript
// API returns: { contacts: [...], count: N }
// Tools must access: response.data?.contacts (not response.data directly)
```

### ✅ pipelineId Required (Deals)
Validates that `list_deals` requires pipelineId parameter to prevent server overload.

### ✅ Response Optimization (Deal Details)
Validates that `get_deal_details` returns simplified nested objects:
- `stage` → only `{ id, name, description }`
- `pipeline` → only `{ id, name, description }`
- `contact` → only `{ id, name, email, phoneNumber }`
- `assignedTo` → only `{ id, name, email }`
- `labels` → array of strings (names only)

## Output

The script provides:
- ✅ Real-time test results with pass/fail status
- ⏱️ Duration for each test
- 📊 Summary report with statistics
- 🔍 Detailed validation messages
- ❌ Error details for failed tests

Example output:
```
🚀 Waly CRM MCP Server - Live Validation
Testing all 27 tools against real API

📋 Discovering existing resources...
  Found pipeline: Sales Pipeline (abc123)
  Found 3 stages
  Found 2 contacts

🔧 Testing Pipeline Tools (5 tools)...
  ✓ PASS list_pipelines - 234ms
  ✓ PASS get_pipeline_details - 189ms
  ...

💼 Testing Deal Tools (7 tools)...
  ✓ PASS list_deals - 156ms
    ✓ pipelineId required validation passed
  ✓ PASS get_deal_details - 198ms
    ✓ Stage simplified (id, name, description only)
    ✓ Pipeline simplified (id, name, description only)
    ✓ Contact simplified
    ✓ Labels simplified to names only
  ...

📊 TEST SUMMARY
============================================================
Total Tests: 27
Passed: 27
Average Duration: 187ms

✅ All tests passed!
```

## Getting Your Bearer Token

1. Log into your Waly CRM instance
2. Go to Settings → API Access
3. Copy your Chatwoot API Bearer token
4. Use it with one of the three methods above

## Cleanup

The script automatically:
- ✅ Deletes test deals created during validation
- ✅ Deletes test stages created during validation
- ⚠️ Keeps test contacts, products, and categories (may have references)

Use `--no-cleanup` flag to keep all test resources for manual inspection.

## Troubleshooting

### Token Error
If you get authentication errors, verify:
- Token is valid and not expired
- Token has correct permissions
- Token belongs to the correct organization

### Test Failures
If tests fail:
1. Check the error message in the summary
2. Run with `--no-cleanup` to inspect test resources
3. Verify your API endpoints are accessible
4. Check that you have necessary permissions (create/update/delete)

### Resource Discovery Failed
If no resources are found:
1. Create at least one pipeline with stages in your CRM
2. Create at least one contact
3. The script will use these for testing

## Development

To run the validation during development:

```bash
# Watch mode for code changes
npm run dev

# In another terminal, run validation
npm run validate
```

## Notes

- The script uses real API calls, so test resources will be created temporarily
- Test resources are prefixed with "Test" and include a timestamp
- Cleanup is automatic unless `--no-cleanup` flag is used
- All tests are independent and can be run multiple times
- The script validates all bug fixes and optimizations made to the MCP server
