# Waly CRM MCP Server

Model Context Protocol (MCP) server for AI agent integration with Waly CRM. This server provides 27 tools across 6 categories, enabling AI agents to interact with your CRM system for managing pipelines, deals, contacts, products, and generating analytics.

## 🚀 Features

- **Multi-tenant Support**: Single instance serving multiple organizations
- **Comprehensive Tools**: 27 tools covering all core CRM operations
- **Read & Write Operations**: Full CRUD support for pipelines, deals, stages, contacts, and products
- **Analytics & Insights**: Generate reports, statistics, and kanban snapshots
- **Secure Authentication**: Bearer token authentication using existing Chatwoot token system
- **Type-Safe**: Built with TypeScript for reliability and developer experience

## 📦 Available Tools

### Pipelines (5 tools)
- `list_pipelines` - List all sales pipelines
- `get_pipeline_details` - Get pipeline details with stages and deals
- `create_pipeline` - Create new pipeline
- `update_pipeline` - Update pipeline properties
- `delete_pipeline` - Delete pipeline (cascades to stages and deals)

### Deals (7 tools)
- `list_deals` - List deals with advanced filtering
- `get_deal_details` - Get complete deal information
- `create_deal` - Create new deal
- `update_deal` - Update deal properties
- `move_deal_to_stage` - Move deal to different stage
- `delete_deal` - Delete deal
- `get_deal_activities` - Get deal activity timeline

### Stages (4 tools)
- `list_stages` - List pipeline stages (kanban columns)
- `create_stage` - Create new stage
- `update_stage` - Update stage properties
- `delete_stage` - Delete stage (requires empty stage)

### Contacts (5 tools)
- `list_contacts` - List all contacts/clients
- `get_contact_details` - Get contact details with associated deals
- `create_contact` - Create new contact
- `update_contact` - Update contact information
- `search_contacts` - Search contacts by name/email/phone

### Products (4 tools)
- `list_products` - List product catalog
- `get_product_details` - Get product details (including AI analysis)
- `list_product_categories` - List product categories
- `add_product_to_deal` - Link product to deal

### Analytics (2 tools)
- `get_pipeline_analytics` - Comprehensive pipeline statistics
- `get_kanban_snapshot` - Complete kanban board view

## 🛠️ Installation

### 1. Install Dependencies

```bash
cd mcp-server
npm install
```

### 2. Build the Server

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` folder.

## ⚙️ Configuration

The server is configured via environment variables:

### Environment Variables

Create a `.env` file in the `mcp-server/` directory:

```bash
# Required: Base URL of your Waly CRM API
CRM_API_URL=http://localhost:3000/api

# Optional: Default bearer token for authentication
# If not set, token must be provided with each request
CRM_BEARER_TOKEN=your_chatwoot_bearer_token_here
```

### Getting a Bearer Token

1. Log into your Waly CRM
2. Go to Organization Settings
3. Navigate to API/Integrations section
4. Generate or copy your Chatwoot integration token
5. Use this token as the `CRM_BEARER_TOKEN`

Alternatively, tokens can be provided per-request by including `_bearerToken` in tool arguments.

## 🚀 Running the Server

### Development Mode

```bash
npm run dev
```

Runs TypeScript compiler in watch mode. Rebuild on file changes.

### Production Mode

```bash
npm start
```

Runs the compiled server from `dist/index.js`.

## 🔌 Integration with AI Agents

### Claude Desktop Integration

Add to your Claude Desktop config (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "waly-crm": {
      "command": "node",
      "args": [
        "/absolute/path/to/waly-crm/mcp-server/dist/index.js"
      ],
      "env": {
        "CRM_API_URL": "http://localhost:3000/api",
        "CRM_BEARER_TOKEN": "your_token_here"
      }
    }
  }
}
```

### Other MCP Clients

The server uses stdio transport and follows the standard MCP protocol. It can be integrated with any MCP-compatible client:

```bash
# Direct execution
node mcp-server/dist/index.js

# With environment variables
CRM_API_URL=http://localhost:3000/api CRM_BEARER_TOKEN=token node mcp-server/dist/index.js
```

## 📖 Usage Examples

### Example 1: List All Pipelines

```typescript
// AI agent calls:
list_pipelines()

// Returns:
{
  "pipelines": [
    {
      "id": "clx1...",
      "name": "Sales Pipeline",
      "stages": [...],
      "_count": { "deals": 15 }
    }
  ],
  "count": 1
}
```

### Example 2: Get Pipeline Analytics

```typescript
// AI agent calls:
get_pipeline_analytics({
  "pipelineId": "clx1..."
})

// Returns:
{
  "pipelineId": "clx1...",
  "pipelineName": "Sales Pipeline",
  "totalDeals": 15,
  "totalValue": 45000,
  "dealsByStage": [
    {
      "stageName": "Lead",
      "dealCount": 5,
      "totalValue": 10000
    },
    ...
  ],
  "conversionRate": "33.33",
  "averageDealValue": "3000.00"
}
```

### Example 3: Create a Deal

```typescript
// AI agent calls:
create_deal({
  "title": "New Enterprise Client",
  "value": 50000,
  "currency": "USD",
  "priority": "high",
  "pipelineId": "clx1...",
  "stageId": "clx2...",
  "contactId": "clx3..."
})

// Returns:
{
  "success": true,
  "deal": { ... },
  "message": "Deal 'New Enterprise Client' created successfully"
}
```

### Example 4: Move Deal Between Stages

```typescript
// AI agent calls:
move_deal_to_stage({
  "dealId": "clx4...",
  "stageId": "clx5..."
})

// Automatically creates activity record and returns updated deal
```

### Example 5: Get Kanban Snapshot

```typescript
// AI agent calls:
get_kanban_snapshot({
  "pipelineId": "clx1..."
})

// Returns complete kanban view:
{
  "pipelineId": "clx1...",
  "pipelineName": "Sales Pipeline",
  "stages": [
    {
      "id": "clx2...",
      "name": "Lead",
      "dealCount": 5,
      "deals": [
        {
          "id": "clx4...",
          "title": "Deal 1",
          "value": 5000,
          "priority": "high",
          "contact": { ... },
          "assignedTo": { ... }
        }
      ]
    }
  ]
}
```

## 🔐 Authentication & Security

### Multi-Tenant Isolation

The server enforces organization-level isolation through bearer tokens:

1. Each request includes a bearer token
2. The token is validated against the CRM's authentication system
3. The CRM automatically filters all data by the token's organization
4. Row-level security ensures data isolation

### Token Sources

Tokens can be provided in two ways:

1. **Environment Variable** (recommended for single-org deployments):
   ```bash
   CRM_BEARER_TOKEN=your_token_here
   ```

2. **Per-Request** (recommended for multi-org scenarios):
   ```typescript
   create_deal({
     "_bearerToken": "org_specific_token",
     "title": "New Deal",
     ...
   })
   ```

### Subscription Limits

The server respects CRM subscription limits:

- Creating pipelines checks pipeline limit (returns 402 if exceeded)
- Creating deals checks deal limit (returns 402 if exceeded)
- Other operations follow organization permissions

## 🏗️ Architecture

```
mcp-server/
├── src/
│   ├── index.ts              # Main MCP server
│   ├── config.ts             # Configuration management
│   ├── auth.ts               # Authentication utilities
│   ├── tools/
│   │   ├── pipelines.ts      # Pipeline tools
│   │   ├── deals.ts          # Deal tools
│   │   ├── stages.ts         # Stage tools
│   │   ├── contacts.ts       # Contact tools
│   │   ├── products.ts       # Product tools
│   │   └── analytics.ts      # Analytics tools
│   └── utils/
│       ├── api-client.ts     # HTTP client wrapper
│       └── validators.ts     # Zod validation schemas
├── package.json
├── tsconfig.json
└── README.md
```

### Design Principles

1. **API-First**: All operations call existing REST APIs (no direct DB access)
2. **Stateless**: Each request is independent
3. **Type-Safe**: Zod validation for all inputs
4. **Error Handling**: Comprehensive error messages and status codes
5. **Standards-Compliant**: Follows MCP specification exactly

## 🧪 Testing

### Manual Testing

You can test the server using MCP Inspector:

```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

This opens a web UI where you can:
- View all available tools
- Call tools with custom arguments
- See responses in real-time

### Testing Individual Tools

```bash
# Set environment
export CRM_API_URL=http://localhost:3000/api
export CRM_BEARER_TOKEN=your_token

# Run server
node dist/index.js

# In another terminal, use MCP client or inspector
```

## 🐛 Troubleshooting

### Server Won't Start

```bash
# Check that TypeScript compiled successfully
npm run build

# Check for compilation errors
ls -la dist/

# Verify environment variables
echo $CRM_API_URL
echo $CRM_BEARER_TOKEN
```

### Authentication Errors

```
Error: No bearer token provided
```

**Solution**: Set `CRM_BEARER_TOKEN` environment variable or include `_bearerToken` in request.

### Connection Refused

```
Failed to connect to API
```

**Solution**: Verify `CRM_API_URL` points to running CRM instance. Check that port is correct.

### 402 Payment Required

```
Pipeline limit reached
```

**Solution**: This is expected behavior when subscription limits are exceeded. Upgrade subscription or delete unused resources.

## 🔄 Development

### Adding New Tools

1. Create tool definition in appropriate file (e.g., `tools/deals.ts`):

```typescript
export const myNewTool = {
  name: 'my_new_tool',
  description: 'Does something cool',
  inputSchema: {
    type: 'object',
    properties: {
      param: { type: 'string' }
    },
    required: ['param']
  }
};
```

2. Implement handler function:

```typescript
export async function handleMyNewTool(client: CRMApiClient, args: unknown) {
  const { param } = validateArgs(schema, args);
  const response = await client.get('/endpoint');
  return response.data;
}
```

3. Add to tool list and handler switch statement

4. Rebuild and test

### API Changes

If CRM APIs change:

1. Update `utils/api-client.ts` if needed
2. Update tool implementations in `tools/*.ts`
3. Update validators in `utils/validators.ts`
4. Rebuild and test thoroughly

## 📊 Performance Considerations

- **Caching**: Consider adding response caching for frequently accessed data
- **Rate Limiting**: Implement rate limiting if serving many concurrent agents
- **Batch Operations**: For bulk operations, consider adding batch tools
- **Pagination**: Large lists may benefit from pagination support

## 🤝 Contributing

When contributing:

1. Maintain type safety with TypeScript
2. Add Zod validation for all new inputs
3. Follow existing code structure
4. Update documentation
5. Test with real CRM instance

## 📝 License

MIT

## 🆘 Support

For issues and questions:

1. Check this README first
2. Review [MCP documentation](https://modelcontextprotocol.io)
3. Check Waly CRM API documentation
4. Open an issue in the repository

---

**Built with ❤️ for Waly CRM**
