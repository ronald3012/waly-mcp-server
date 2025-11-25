# Quick Start Guide - Waly CRM MCP Server

Get your MCP server up and running in 5 minutes!

## 1️⃣ Install Dependencies

```bash
cd mcp-server
npm install
```

## 2️⃣ Build the Server

```bash
npm run build
```

## 3️⃣ Configure Environment

Create a `.env` file:

```bash
cp .env.example .env
```

Edit `.env`:

```bash
CRM_API_URL=http://localhost:3000/api
CRM_BEARER_TOKEN=your_token_here
```

### How to get your Bearer Token:

1. Log into Waly CRM
2. Go to **Organization Settings**
3. Navigate to **Integrations** or **API** section
4. Find or generate your **Chatwoot Integration Token**
5. Copy and paste it into `.env`

## 4️⃣ Test the Server

### Option A: Using MCP Inspector (Recommended)

```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

This opens a web interface where you can:
- See all 27 available tools
- Test tools with sample data
- View responses in real-time

### Option B: Direct Test

```bash
npm start
```

You should see:
```
Starting Waly CRM MCP Server...
API URL: http://localhost:3000/api
Default token configured: true
Available tools: 27

Waly CRM MCP Server running on stdio
Ready to accept requests from AI agents
```

## 5️⃣ Connect to Claude Desktop

### macOS

1. Open Claude Desktop config:
   ```bash
   code ~/Library/Application\ Support/Claude/claude_desktop_config.json
   ```

2. Add the server:
   ```json
   {
     "mcpServers": {
       "waly-crm": {
         "command": "node",
         "args": [
           "/Users/YOUR_USERNAME/path/to/waly-crm/mcp-server/dist/index.js"
         ],
         "env": {
           "CRM_API_URL": "http://localhost:3000/api",
           "CRM_BEARER_TOKEN": "your_token_here"
         }
       }
     }
   }
   ```

3. **Important**: Replace `/Users/YOUR_USERNAME/path/to/waly-crm/` with the actual absolute path

4. Restart Claude Desktop

### Windows

1. Open: `%APPDATA%\Claude\claude_desktop_config.json`

2. Use Windows-style paths:
   ```json
   {
     "mcpServers": {
       "waly-crm": {
         "command": "node",
         "args": [
           "C:\\Users\\YOUR_USERNAME\\path\\to\\waly-crm\\mcp-server\\dist\\index.js"
         ],
         "env": {
           "CRM_API_URL": "http://localhost:3000/api",
           "CRM_BEARER_TOKEN": "your_token_here"
         }
       }
     }
   }
   ```

### Linux

1. Open: `~/.config/Claude/claude_desktop_config.json`

2. Follow macOS instructions above

## 6️⃣ Verify Connection

In Claude Desktop, try:

```
List all pipelines in my CRM
```

Claude should use the `list_pipelines` tool and show your pipelines!

## 🎉 You're Done!

Your AI agent can now:
- ✅ List and manage pipelines
- ✅ Create and update deals
- ✅ Track contacts/clients
- ✅ Manage stages and products
- ✅ Generate analytics and reports

## 📚 Next Steps

- Read [README.md](./README.md) for complete documentation
- Check [EXAMPLES.md](./EXAMPLES.md) for usage examples
- Try asking Claude to:
  - "Show me analytics for my sales pipeline"
  - "Create a new deal for Acme Corp worth $50,000"
  - "Find all high priority unassigned deals"
  - "Give me a snapshot of my kanban board"

## 🐛 Troubleshooting

### "No bearer token provided"
- Check that `CRM_BEARER_TOKEN` is set in `.env` or Claude Desktop config
- Verify the token is valid by testing it with a curl request

### "Connection refused"
- Make sure your Waly CRM is running on `http://localhost:3000`
- Update `CRM_API_URL` if using a different port

### "Unknown tool: list_pipelines"
- Rebuild the server: `npm run build`
- Restart Claude Desktop
- Check that the path in `claude_desktop_config.json` is correct

### Claude doesn't see the tools
- Verify absolute path in config (use `pwd` to get full path)
- Check Claude Desktop logs: Help → View Logs
- Restart Claude Desktop completely

## 💡 Pro Tips

1. **Development Mode**: Use `npm run dev` for auto-rebuild on changes
2. **Multiple Orgs**: Use different bearer tokens per request via `_bearerToken` parameter
3. **Local Testing**: Use MCP Inspector before connecting to Claude Desktop
4. **Debug**: Check server logs in Claude Desktop (Help → View Logs)

## 🆘 Need Help?

- Check the main [README.md](./README.md)
- Review [EXAMPLES.md](./EXAMPLES.md) for usage patterns
- Open an issue on GitHub
- Check [MCP Documentation](https://modelcontextprotocol.io)

---

Happy automating! 🚀
