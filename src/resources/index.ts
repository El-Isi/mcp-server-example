import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { prisma } from '../db.js';

/**
 * Resources expose contextual data that the LLM can read.
 * Unlike tools (which perform actions), resources are read-only context.
 */
export function registerResources(server: McpServer) {
  // Resource: list of all projects with task counts
  server.registerResource(
    'projects',
    'tasks://projects',
    {
      title: 'Projects Overview',
      description: 'List of all projects with their task counts and status breakdown',
      mimeType: 'application/json',
    },
    async (uri) => {
      const projects = await prisma.project.findMany({
        include: {
          _count: { select: { tasks: true } },
          tasks: { select: { status: true } },
        },
      });

      const enriched = projects.map((p) => {
        const statusCounts = p.tasks.reduce((acc, t) => {
          acc[t.status] = (acc[t.status] ?? 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        return {
          id: p.id,
          name: p.name,
          description: p.description,
          totalTasks: p._count.tasks,
          statusBreakdown: statusCounts,
        };
      });

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(enriched, null, 2),
          },
        ],
      };
    }
  );

  // Resource: dashboard stats
  server.registerResource(
    'dashboard',
    'tasks://dashboard',
    {
      title: 'Tasks Dashboard',
      description: 'High-level statistics about all tasks',
      mimeType: 'application/json',
    },
    async (uri) => {
      const [total, byStatus, byPriority, overdue] = await Promise.all([
        prisma.task.count(),
        prisma.task.groupBy({ by: ['status'], _count: true }),
        prisma.task.groupBy({ by: ['priority'], _count: true }),
        prisma.task.count({
          where: {
            dueDate: { lt: new Date() },
            status: { notIn: ['COMPLETED', 'CANCELLED'] },
          },
        }),
      ]);

      const dashboard = {
        totalTasks: total,
        byStatus: Object.fromEntries(byStatus.map((s) => [s.status, s._count])),
        byPriority: Object.fromEntries(
          byPriority.map((p) => [p.priority, p._count])
        ),
        overdueTasks: overdue,
      };

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(dashboard, null, 2),
          },
        ],
      };
    }
  );
}
