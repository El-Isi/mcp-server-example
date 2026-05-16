import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { registerTools } from './tools/index.js';
import { registerResources } from './resources/index.js';
import { registerPrompts } from './prompts/index.js';

/**
 * Creates and configures the MCP server with all tools, resources, and prompts.
 */
export function createServer(): McpServer {
  const server = new McpServer({
    name: 'mcp-server-example',
    version: '1.0.0',
  });

  registerTools(server);
  registerResources(server);
  registerPrompts(server);

  return server;
}
