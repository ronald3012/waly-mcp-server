#!/bin/bash

# Helper script to get the absolute path for Claude Desktop configuration

echo "================================"
echo "Waly CRM MCP Server - Path Helper"
echo "================================"
echo ""
echo "Use this path in your Claude Desktop configuration:"
echo ""
echo "$(pwd)/dist/index.js"
echo ""
echo "================================"
echo ""
echo "Example claude_desktop_config.json:"
echo ""
cat << 'EOF'
{
  "mcpServers": {
    "waly-crm": {
      "command": "node",
      "args": [
        "PASTE_THE_PATH_ABOVE_HERE"
      ],
      "env": {
        "CRM_API_URL": "http://localhost:3000/api",
        "CRM_BEARER_TOKEN": "your_chatwoot_bearer_token_here"
      }
    }
  }
}
EOF
echo ""
echo "================================"
echo ""
echo "Next steps:"
echo "1. Copy the path shown above"
echo "2. Open Claude Desktop config file:"
echo "   - macOS: ~/Library/Application Support/Claude/claude_desktop_config.json"
echo "   - Windows: %APPDATA%\\Claude\\claude_desktop_config.json"
echo "   - Linux: ~/.config/Claude/claude_desktop_config.json"
echo "3. Replace 'PASTE_THE_PATH_ABOVE_HERE' with the copied path"
echo "4. Update CRM_BEARER_TOKEN with your actual token"
echo "5. Restart Claude Desktop"
echo ""
