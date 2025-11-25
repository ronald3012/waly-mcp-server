# Waly CRM MCP Server - Usage Examples

This document provides practical examples of how AI agents can use the MCP server to interact with Waly CRM.

## Table of Contents

1. [Pipeline Management](#pipeline-management)
2. [Deal Management](#deal-management)
3. [Contact Management](#contact-management)
4. [Analytics & Reporting](#analytics--reporting)
5. [Common Workflows](#common-workflows)

---

## Pipeline Management

### List all pipelines in the organization

**Tool**: `list_pipelines`

```json
{}
```

**Response**:
```json
{
  "pipelines": [
    {
      "id": "clx123",
      "name": "Sales Pipeline",
      "description": "Main sales process",
      "color": "#036658",
      "isActive": true,
      "stages": [
        { "id": "stage1", "name": "Lead", "order": 0 },
        { "id": "stage2", "name": "Qualified", "order": 1 },
        { "id": "stage3", "name": "Proposal", "order": 2 }
      ],
      "_count": { "deals": 25 }
    }
  ],
  "count": 1
}
```

### Create a new pipeline

**Tool**: `create_pipeline`

```json
{
  "name": "Partner Pipeline",
  "description": "Pipeline for partner opportunities",
  "color": "#2563eb",
  "order": 1
}
```

---

## Deal Management

### List deals with filters

**Tool**: `list_deals`

**Example 1: High priority deals**
```json
{
  "priority": "high"
}
```

**Example 2: Deals in specific stage**
```json
{
  "pipelineId": "clx123",
  "stageId": "stage2"
}
```

**Example 3: Unassigned deals**
```json
{
  "assignedToId": "unassigned"
}
```

**Example 4: Search deals**
```json
{
  "search": "enterprise"
}
```

**Example 5: Combined filters**
```json
{
  "pipelineId": "clx123",
  "priority": "high,medium",
  "search": "acme"
}
```

### Create a new deal

**Tool**: `create_deal`

**Basic deal**:
```json
{
  "title": "Acme Corp - Enterprise License",
  "description": "100 user licenses for Acme Corporation",
  "value": 50000,
  "currency": "USD",
  "priority": "high",
  "pipelineId": "clx123",
  "stageId": "stage1"
}
```

**Deal with contact and assignment**:
```json
{
  "title": "TechStart - Annual Subscription",
  "value": 12000,
  "currency": "USD",
  "priority": "medium",
  "pipelineId": "clx123",
  "stageId": "stage2",
  "contactId": "contact123",
  "assignedToId": "user456",
  "expectedCloseAt": "2025-02-15T00:00:00Z"
}
```

### Move deal to another stage

**Tool**: `move_deal_to_stage`

```json
{
  "dealId": "deal123",
  "stageId": "stage3"
}
```

This automatically creates an activity record tracking the stage change.

### Update deal details

**Tool**: `update_deal`

**Update value and priority**:
```json
{
  "dealId": "deal123",
  "value": 75000,
  "priority": "high"
}
```

**Mark deal as won**:
```json
{
  "dealId": "deal123",
  "status": "won",
  "closedAt": "2025-01-15T10:30:00Z"
}
```

**Reassign deal**:
```json
{
  "dealId": "deal123",
  "assignedToId": "newUser789"
}
```

---

## Contact Management

### Create a contact

**Tool**: `create_contact`

**Basic contact**:
```json
{
  "name": "John Doe",
  "email": "john@acme.com",
  "phoneNumber": "+1-555-0123"
}
```

**Contact with custom fields**:
```json
{
  "name": "Jane Smith",
  "email": "jane@techstart.com",
  "phoneNumber": "+1-555-0456",
  "clientStatus": "client",
  "additionalInfo": {
    "company": "TechStart Inc",
    "position": "CTO",
    "industry": "Technology",
    "employeeCount": 50
  }
}
```

### Search contacts

**Tool**: `search_contacts`

```json
{
  "query": "acme"
}
```

Searches across name, email, and phone number fields.

### Get contact with all deals

**Tool**: `get_contact_details`

```json
{
  "contactId": "contact123"
}
```

**Response includes**:
- Contact information
- All associated deals
- Labels
- Conversations (if synced with Chatwoot)

---

## Analytics & Reporting

### Get pipeline analytics

**Tool**: `get_pipeline_analytics`

```json
{
  "pipelineId": "clx123"
}
```

**Response**:
```json
{
  "pipelineId": "clx123",
  "pipelineName": "Sales Pipeline",
  "totalDeals": 25,
  "totalValue": 450000,
  "currency": "USD",

  "dealsByStage": [
    {
      "stageId": "stage1",
      "stageName": "Lead",
      "stageOrder": 0,
      "dealCount": 10,
      "totalValue": 100000
    },
    {
      "stageId": "stage2",
      "stageName": "Qualified",
      "stageOrder": 1,
      "dealCount": 8,
      "totalValue": 200000
    },
    {
      "stageId": "stage3",
      "stageName": "Proposal",
      "stageOrder": 2,
      "dealCount": 7,
      "totalValue": 150000
    }
  ],

  "dealsByStatus": {
    "active": 20,
    "won": 3,
    "lost": 2
  },

  "dealsByPriority": {
    "high": 8,
    "medium": 12,
    "low": 5
  },

  "conversionRate": "12.00",
  "averageDealValue": "18000.00",

  "dealsWithContact": 22,
  "dealsWithoutContact": 3,
  "assignedDeals": 23,
  "unassignedDeals": 2
}
```

### Get kanban snapshot

**Tool**: `get_kanban_snapshot`

```json
{
  "pipelineId": "clx123"
}
```

Returns a complete view of the kanban board with all stages and their deals organized visually.

---

## Common Workflows

### Workflow 1: New Lead from Contact Form

When a new contact submits a form on your website:

```typescript
// 1. Create contact
const contact = await create_contact({
  "name": "Sarah Johnson",
  "email": "sarah@newcompany.com",
  "phoneNumber": "+1-555-0789",
  "clientStatus": "prospect"
});

// 2. Create deal in first stage
const deal = await create_deal({
  "title": "New Company - Initial Contact",
  "value": 0,
  "priority": "medium",
  "pipelineId": "sales-pipeline-id",
  "stageId": "lead-stage-id",
  "contactId": contact.contact.id
});
```

### Workflow 2: Qualify and Assign Lead

When sales team reviews a lead:

```typescript
// 1. Update deal with estimated value
await update_deal({
  "dealId": "deal123",
  "value": 25000,
  "priority": "high",
  "assignedToId": "sales-rep-id"
});

// 2. Move to qualified stage
await move_deal_to_stage({
  "dealId": "deal123",
  "stageId": "qualified-stage-id"
});
```

### Workflow 3: Daily Sales Report

Generate daily summary for management:

```typescript
// 1. Get pipeline analytics
const analytics = await get_pipeline_analytics({
  "pipelineId": "sales-pipeline-id"
});

// 2. Get high priority deals
const highPriorityDeals = await list_deals({
  "priority": "high",
  "pipelineId": "sales-pipeline-id"
});

// 3. Get unassigned deals
const unassignedDeals = await list_deals({
  "assignedToId": "unassigned",
  "pipelineId": "sales-pipeline-id"
});

// AI agent can then format this into a report
```

### Workflow 4: Close a Deal

When a deal is won:

```typescript
// Update deal status
await update_deal({
  "dealId": "deal123",
  "status": "won",
  "closedAt": new Date().toISOString(),
  "value": 50000 // Final negotiated value
});

// Update contact status to client
await update_contact({
  "contactId": "contact123",
  "clientStatus": "client"
});
```

### Workflow 5: Pipeline Health Check

Identify bottlenecks:

```typescript
// 1. Get kanban snapshot
const kanban = await get_kanban_snapshot({
  "pipelineId": "sales-pipeline-id"
});

// 2. AI agent analyzes:
// - Stages with too many deals
// - Deals stuck in one stage too long
// - Value distribution across stages
// - Deals missing assignments or contacts

// 3. Generate recommendations
```

### Workflow 6: Bulk Deal Assignment

Assign unassigned deals to team members:

```typescript
// 1. Get unassigned deals
const unassigned = await list_deals({
  "assignedToId": "unassigned"
});

// 2. For each deal, assign to appropriate rep
// (AI agent can use deal value, priority, etc. to decide)
for (const deal of unassigned.deals) {
  await update_deal({
    "dealId": deal.id,
    "assignedToId": determineAssignee(deal)
  });
}
```

### Workflow 7: Product-Linked Deal

Create deal with product:

```typescript
// 1. List available products
const products = await list_products();

// 2. Create deal
const deal = await create_deal({
  "title": "Enterprise Product Sale",
  "pipelineId": "sales-pipeline-id",
  "stageId": "proposal-stage-id"
});

// 3. Add product to deal
await add_product_to_deal({
  "dealId": deal.deal.id,
  "productId": "product123",
  "quantity": 5,
  "price": 999.99
});
```

---

## Tips for AI Agents

### 1. Always Check Analytics First

Before making recommendations, get the current state:

```json
{
  "tool": "get_pipeline_analytics",
  "args": { "pipelineId": "..." }
}
```

### 2. Use Filters for Efficiency

Instead of listing all deals, filter:

```json
{
  "priority": "high",
  "stageId": "specific-stage"
}
```

### 3. Batch Read Operations

When generating reports, make multiple tool calls in parallel:
- `list_pipelines`
- `get_pipeline_analytics` for each pipeline
- `list_deals` with different filters

### 4. Track Activities

When moving deals or making updates, the CRM automatically creates activity records. Use `get_deal_activities` to see the history.

### 5. Handle Errors Gracefully

- **402 Payment Required**: Subscription limit reached
- **404 Not Found**: Invalid ID
- **401 Unauthorized**: Token issue

---

## Multi-Organization Usage

### Per-Request Token

For multi-tenant scenarios, include token with each request:

```json
{
  "_bearerToken": "org-specific-token",
  "title": "New Deal",
  "pipelineId": "...",
  "stageId": "..."
}
```

The `_bearerToken` parameter automatically routes the request to the correct organization.

---

## Advanced Patterns

### Pattern: Smart Lead Routing

```typescript
// AI agent logic:
// 1. Get new deal details
const deal = await get_deal_details({ dealId: "..." });

// 2. Analyze deal characteristics
const value = deal.value;
const priority = deal.priority;
const industry = deal.contact?.additionalInfo?.industry;

// 3. Assign to specialist
let assignTo;
if (value > 100000) assignTo = "enterprise-rep";
else if (industry === "Technology") assignTo = "tech-specialist";
else assignTo = "general-sales";

// 4. Update deal
await update_deal({
  dealId: deal.id,
  assignedToId: assignTo
});
```

### Pattern: Stale Deal Detection

```typescript
// Find deals that haven't moved in 30 days
const allDeals = await list_deals({ pipelineId: "..." });

const staleDeals = allDeals.deals.filter(deal => {
  const lastActivity = deal.activities?.[0]?.createdAt;
  const daysSince = (Date.now() - new Date(lastActivity)) / (1000 * 60 * 60 * 24);
  return daysSince > 30;
});

// Take action on stale deals
```

---

For more examples, check the main [README.md](./README.md)
