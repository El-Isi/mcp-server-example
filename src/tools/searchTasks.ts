import { z } from 'zod';
import { prisma } from '../db.js';

export const searchTasksInputSchema = {
  query: z
    .string()
    .min(1)
    .describe('Search term to match against task title and description'),
  limit: z
    .number()
    .int()
    .positive()
    .max(50)
    .optional()
    .default(10)
    .describe('Maximum number of results'),
};

export async function searchTasksHandler(args: {
  query: string;
  limit?: number;
}) {
  const tasks = await prisma.task.findMany({
    where: {
      OR: [
        { title: { contains: args.query, mode: 'insensitive' } },
        { description: { contains: args.query, mode: 'insensitive' } },
      ],
    },
    include: { project: { select: { name: true } } },
    orderBy: { updatedAt: 'desc' },
    take: args.limit ?? 10,
  });

  if (tasks.length === 0) {
    return {
      content: [
        {
          type: 'text' as const,
          text: `No tasks matched the search query "${args.query}".`,
        },
      ],
    };
  }

  const formatted = tasks
    .map(
      (t) =>
        `• [${t.status}] ${t.title} (${t.priority}) — Project: ${t.project.name}` +
        (t.description ? `\n  ${t.description}` : '')
    )
    .join('\n');

  return {
    content: [
      {
        type: 'text' as const,
        text: `Found ${tasks.length} task(s) matching "${args.query}":\n\n${formatted}`,
      },
    ],
  };
}
