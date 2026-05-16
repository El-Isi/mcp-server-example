#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './server.js';

/**
 * Main entry point for the MCP server.
 * Uses stdio transport for local integration with Claude Desktop and other MCP clients.
 */
async function main() {
  const server = createServer();
  const transport = new StdioServerTransport();

  await server.connect(transport);

  // Log to stderr (stdout is reserved for MCP protocol messages)
  console.error('✅ MCP Tasks Server running on stdio');
}

main().catch((error) => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
