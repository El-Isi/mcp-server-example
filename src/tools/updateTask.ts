import { z } from 'zod';
import { prisma } from '../db.js';

export const updateTaskInputSchema = {
  taskId: z.string().describe('ID of the task to update'),
  title: z.string().min(1).max(200).optional().describe('New title'),
  description: z.string().optional().describe('New description'),
  status: z
    .enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'])
    .optional()
    .describe('New status'),
  priority: z
    .enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
    .optional()
    .describe('New priority'),
  dueDate: z
    .string()
    .optional()
    .describe('New due date in ISO 8601 format (YYYY-MM-DD)'),
};

export async function updateTaskHandler(args: {
  taskId: string;
  title?: string;
  description?: string;
  status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  dueDate?: string;
}) {
  const existing = await prisma.task.findUnique({
    where: { id: args.taskId },
  });

  if (!existing) {
    return {
      content: [
        {
          type: 'text' as const,
          text: `Error: Task with ID "${args.taskId}" not found.`,
        },
      ],
      isError: true,
    };
  }

  const updated = await prisma.task.update({
    where: { id: args.taskId },
    data: {
      ...(args.title !== undefined && { title: args.title }),
      ...(args.description !== undefined && { description: args.description }),
      ...(args.status !== undefined && { status: args.status }),
      ...(args.priority !== undefined && { priority: args.priority }),
      ...(args.dueDate !== undefined && { dueDate: new Date(args.dueDate) }),
    },
    include: { project: { select: { name: true } } },
  });

  return {
    content: [
      {
        type: 'text' as const,
        text:
          `✅ Task updated:\n\n` +
          `Title: ${updated.title}\n` +
          `Status: ${updated.status}\n` +
          `Priority: ${updated.priority}\n` +
          `Project: ${updated.project.name}` +
          (updated.dueDate ? `\nDue: ${updated.dueDate.toISOString().split('T')[0]}` : ''),
      },
    ],
  };
}
