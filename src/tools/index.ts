import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { listTasksInputSchema, listTasksHandler } from './listTasks.js';
import { createTaskInputSchema, createTaskHandler } from './createTask.js';
import { updateTaskInputSchema, updateTaskHandler } from './updateTask.js';
import { deleteTaskInputSchema, deleteTaskHandler } from './deleteTask.js';
import { searchTasksInputSchema, searchTasksHandler } from './searchTasks.js';

/**
 * Register all tools with the MCP server.
 * Each tool follows the pattern: name, schema definition, handler.
 */
export function registerTools(server: McpServer) {
  server.registerTool(
    'list_tasks',
    {
      title: 'List Tasks',
      description:
        'List tasks with optional filters by status, priority, or project name. Returns up to 100 tasks ordered by priority and creation date.',
      inputSchema: listTasksInputSchema,
    },
    listTasksHandler
  );

  server.registerTool(
    'create_task',
    {
      title: 'Create Task',
      description:
        'Create a new task in an existing project. Requires title and project name. Optionally set priority and due date.',
      inputSchema: createTaskInputSchema,
    },
    createTaskHandler
  );

  server.registerTool(
    'update_task',
    {
      title: 'Update Task',
      description:
        'Update an existing task by ID. Any field (title, description, status, priority, dueDate) can be updated independently.',
      inputSchema: updateTaskInputSchema,
    },
    updateTaskHandler
  );

  server.registerTool(
    'delete_task',
    {
      title: 'Delete Task',
      description: 'Permanently delete a task by ID. This action cannot be undone.',
      inputSchema: deleteTaskInputSchema,
    },
    deleteTaskHandler
  );

  server.registerTool(
    'search_tasks',
    {
      title: 'Search Tasks',
      description:
        'Full-text search across task titles and descriptions. Useful for finding tasks when you only remember a keyword.',
      inputSchema: searchTasksInputSchema,
    },
    searchTasksHandler
  );
}
