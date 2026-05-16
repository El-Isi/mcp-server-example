import { z } from 'zod';
import { prisma } from '../db.js';

export const deleteTaskInputSchema = {
  taskId: z.string().describe('ID of the task to delete'),
};

export async function deleteTaskHandler(args: { taskId: string }) {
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

  await prisma.task.delete({ where: { id: args.taskId } });

  return {
    content: [
      {
        type: 'text' as const,
        text: `✅ Task "${existing.title}" deleted successfully.`,
      },
    ],
  };
}
