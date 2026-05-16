import { z } from 'zod';
import { prisma } from '../db.js';

export const createTaskInputSchema = {
  title: z.string().min(1).max(200).describe('Title of the task'),
  description: z.string().optional().describe('Detailed description of the task'),
  projectName: z
    .string()
    .describe('Name of the project this task belongs to (must exist)'),
  priority: z
    .enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
    .optional()
    .default('MEDIUM')
    .describe('Priority level of the task'),
  dueDate: z
    .string()
    .optional()
    .describe('Due date in ISO 8601 format (YYYY-MM-DD)'),
};

export async function createTaskHandler(args: {
  title: string;
  description?: string;
  projectName: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  dueDate?: string;
}) {
  // Find project by name
  const project = await prisma.project.findUnique({
    where: { name: args.projectName },
  });

  if (!project) {
    return {
      content: [
        {
          type: 'text' as const,
          text: `Error: Project "${args.projectName}" not found. Use list_projects to see available projects.`,
        },
      ],
      isError: true,
    };
  }

  const task = await prisma.task.create({
    data: {
      title: args.title,
      description: args.description,
      priority: args.priority ?? 'MEDIUM',
      dueDate: args.dueDate ? new Date(args.dueDate) : null,
      projectId: project.id,
    },
    include: { project: { select: { name: true } } },
  });

  return {
    content: [
      {
        type: 'text' as const,
        text:
          `✅ Task created successfully:\n\n` +
          `ID: ${task.id}\n` +
          `Title: ${task.title}\n` +
          `Project: ${task.project.name}\n` +
          `Priority: ${task.priority}\n` +
          `Status: ${task.status}` +
          (task.dueDate ? `\nDue: ${task.dueDate.toISOString().split('T')[0]}` : ''),
      },
    ],
  };
}
