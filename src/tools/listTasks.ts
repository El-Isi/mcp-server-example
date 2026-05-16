import { z } from 'zod';
import { prisma } from '../db.js';

export const listTasksInputSchema = {
  status: z
    .enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'])
    .optional()
    .describe('Filter by task status'),
  priority: z
    .enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
    .optional()
    .describe('Filter by priority level'),
  projectName: z
    .string()
    .optional()
    .describe('Filter by project name (case-insensitive partial match)'),
  limit: z
    .number()
    .int()
    .positive()
    .max(100)
    .optional()
    .default(20)
    .describe('Maximum number of tasks to return'),
};

export async function listTasksHandler(args: {
  status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  projectName?: string;
  limit?: number;
}) {
  const tasks = await prisma.task.findMany({
    where: {
      ...(args.status && { status: args.status }),
      ...(args.priority && { priority: args.priority }),
      ...(args.projectName && {
        project: {
          name: { contains: args.projectName, mode: 'insensitive' },
        },
      }),
    },
    include: {
      project: { select: { name: true } },
    },
    orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
    take: args.limit ?? 20,
  });

  if (tasks.length === 0) {
    return {
      content: [
        {
          type: 'text' as const,
          text: 'No tasks found matching the given filters.',
        },
      ],
    };
  }

  const formatted = tasks
    .map(
      (t) =>
        `• [${t.status}] ${t.title} (${t.priority})\n` +
        `  ID: ${t.id}\n` +
        `  Project: ${t.project.name}` +
        (t.dueDate ? ` — Due: ${t.dueDate.toISOString().split('T')[0]}` : '') +
        (t.description ? `\n  ${t.description}` : '')
    )
    .join('\n\n');

  return {
    content: [
      {
        type: 'text' as const,
        text: `Found ${tasks.length} task(s):\n\n${formatted}`,
      },
    ],
  };
}
