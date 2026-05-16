# Connecting to Claude Desktop

Once the server is built (`npm run build`), you can connect it to
[Claude Desktop](https://claude.ai/download) to interact with it using
natural language.

## 1. Locate your Claude Desktop config

The config file lives at:

- **macOS:**   `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux:**   `~/.config/Claude/claude_desktop_config.json`

If the file does not exist, create it.

## 2. Add this MCP server

Edit the config to register this server. Replace `/absolute/path/to`
with the actual absolute path of where you cloned the project.

```json
{
  "mcpServers": {
    "tasks": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-server-example/dist/index.js"],
      "env": {
        "DATABASE_URL": "postgresql://mcp:mcp_dev_password@localhost:5433/mcp_tasks?schema=public"
      }
    }
  }
}
```

> 💡 **Tip:** on macOS/Linux, you can get the absolute path with:
> `cd mcp-server-example && pwd`

## 3. Restart Claude Desktop

After saving the config, fully quit and reopen Claude Desktop. The
"tasks" server should appear in the tools menu (look for the slider
icon in the input bar).

## 4. Try it out

Some prompts to try in Claude Desktop:

- *"List all high-priority tasks that are still pending."*
- *"Create a task called 'Write documentation' for the AI Integration project."*
- *"What's on my plate today? Use the dashboard resource."*
- *"Mark task XYZ as completed."*
- *"Run the standup report for the Mobile App Launch project."*

## Troubleshooting

**Server doesn't show up in Claude Desktop**
- Make sure you ran `npm run build` (the `dist/` folder must exist)
- Check that the path in the config is absolute, not relative
- Verify PostgreSQL is running: `docker compose ps`

**"Failed to connect to database"**
- Make sure PostgreSQL is running: `docker compose up -d`
- Verify the `DATABASE_URL` matches your `.env`

**Want to inspect the server without Claude Desktop?**
- Run `npm run inspector` to launch the official MCP Inspector,
  a browser-based UI for testing tools, resources, and prompts.
