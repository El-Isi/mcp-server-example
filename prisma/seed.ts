import { PrismaClient, TaskStatus, Priority } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();

  // Create projects
  const websiteProject = await prisma.project.create({
    data: {
      name: 'Website Redesign',
      description: 'Complete overhaul of the company website with modern design',
    },
  });

  const mobileProject = await prisma.project.create({
    data: {
      name: 'Mobile App Launch',
      description: 'Native iOS and Android app development',
    },
  });

  const aiProject = await prisma.project.create({
    data: {
      name: 'AI Integration',
      description: 'Integrate AI features into existing products',
    },
  });

  // Create tasks
  const tasks = [
    // Website project tasks
    {
      title: 'Design new homepage',
      description: 'Create mockups for the new homepage layout',
      status: TaskStatus.COMPLETED,
      priority: Priority.HIGH,
      projectId: websiteProject.id,
      dueDate: new Date('2026-04-15'),
    },
    {
      title: 'Implement responsive navigation',
      description: 'Build mobile-friendly navigation component',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      projectId: websiteProject.id,
      dueDate: new Date('2026-05-20'),
    },
    {
      title: 'Optimize page load speed',
      description: 'Reduce initial load time to under 2 seconds',
      status: TaskStatus.PENDING,
      priority: Priority.MEDIUM,
      projectId: websiteProject.id,
      dueDate: new Date('2026-06-01'),
    },

    // Mobile project tasks
    {
      title: 'Setup React Native project',
      description: 'Initialize project with TypeScript and navigation',
      status: TaskStatus.COMPLETED,
      priority: Priority.HIGH,
      projectId: mobileProject.id,
    },
    {
      title: 'Implement authentication flow',
      description: 'OAuth and email/password login',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.URGENT,
      projectId: mobileProject.id,
      dueDate: new Date('2026-05-25'),
    },
    {
      title: 'Design app icon and splash screen',
      description: 'Create branded assets for app stores',
      status: TaskStatus.PENDING,
      priority: Priority.LOW,
      projectId: mobileProject.id,
    },

    // AI project tasks
    {
      title: 'Build MCP server for internal tools',
      description: 'Expose database operations to Claude via MCP',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      projectId: aiProject.id,
      dueDate: new Date('2026-05-30'),
    },
    {
      title: 'Implement RAG pipeline for docs',
      description: 'Vector search over internal documentation',
      status: TaskStatus.PENDING,
      priority: Priority.MEDIUM,
      projectId: aiProject.id,
      dueDate: new Date('2026-06-15'),
    },
    {
      title: 'Evaluate LLM providers',
      description: 'Compare Anthropic, OpenAI, and Google models for our use case',
      status: TaskStatus.COMPLETED,
      priority: Priority.MEDIUM,
      projectId: aiProject.id,
    },
    {
      title: 'Setup observability with Langfuse',
      description: 'Track LLM calls, costs, and latencies',
      status: TaskStatus.PENDING,
      priority: Priority.HIGH,
      projectId: aiProject.id,
      dueDate: new Date('2026-06-10'),
    },
  ];

  for (const task of tasks) {
    await prisma.task.create({ data: task });
  }

  const projectCount = await prisma.project.count();
  const taskCount = await prisma.task.count();

  console.log(`✅ Seeded ${projectCount} projects and ${taskCount} tasks`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
