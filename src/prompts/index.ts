import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

/**
 * Prompts are reusable templates that help users invoke common workflows.
 * They appear as slash commands or quick actions in MCP clients.
 */
export function registerPrompts(server: McpServer) {
  // Prompt: standup report
  server.registerPrompt(
    'standup_report',
    {
      title: 'Generate Daily Standup Report',
      description:
        'Generate a structured daily standup report based on current tasks',
      argsSchema: {
        projectName: z
          .string()
          .optional()
          .describe('Optionally filter by a specific project'),
      },
    },
    ({ projectName }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text:
              `Generate a daily standup report${projectName ? ` for the project "${projectName}"` : ''}.\n\n` +
              `Use the list_tasks tool to get current tasks, then organize the output as:\n` +
              `1. **Completed yesterday** (status: COMPLETED, recent)\n` +
              `2. **In progress today** (status: IN_PROGRESS)\n` +
              `3. **Blockers / Urgent** (priority: URGENT or HIGH, status: PENDING)\n\n` +
              `Keep it concise and actionable.`,
          },
        },
      ],
    })
  );

  // Prompt: prioritization advice
  server.registerPrompt(
    'prioritize_backlog',
    {
      title: 'Prioritize Backlog',
      description:
        'Analyze pending tasks and suggest a prioritization strategy',
      argsSchema: {},
    },
    () => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text:
              `Analyze the current task backlog and suggest a prioritization strategy.\n\n` +
              `Steps:\n` +
              `1. Read the tasks://dashboard resource for an overview.\n` +
              `2. Use list_tasks with status=PENDING to see all pending work.\n` +
              `3. Identify overdue tasks (dueDate in the past).\n` +
              `4. Recommend which 3-5 tasks should be tackled next and why.\n\n` +
              `Consider priority, due dates, and project distribution.`,
          },
        },
      ],
    })
  );
}
