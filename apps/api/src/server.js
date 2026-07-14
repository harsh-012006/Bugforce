import 'dotenv/config';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { connectMongo, disconnectMongo } from './db.js';
import { createInMemoryTaskRepository, createMongoTaskRepository } from './repositories/taskRepository.js';
import { createTaskService } from './services/taskService.js';

function seedTasks() {
  const now = new Date();

  return [
    {
      id: 'seed-1',
      title: 'Stabilize onboarding flow',
      description: 'Review the first-run path for missing validation and copy.',
      status: 'in-progress',
      priority: 'high',
      dueDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'seed-2',
      title: 'Audit notification retry policy',
      description: 'Confirm background retries are capped and observable.',
      status: 'todo',
      priority: 'medium',
      dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'seed-3',
      title: 'Clean up stale archived tasks',
      description: 'Verify archived records can still be restored safely.',
      status: 'blocked',
      priority: 'low',
      dueDate: null,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

async function bootstrap() {
  const config = loadConfig(process.env);
  let repository;
  let mongoConnection = null;

  if (config.useMongo) {
    mongoConnection = await connectMongo(config);
    repository = createMongoTaskRepository();
  } else {
    repository = createInMemoryTaskRepository(seedTasks());
    console.warn('BugForge API started in memory mode because MONGO_URI is not configured.');
  }

  const taskService = createTaskService(repository);
  const app = createApp({
    taskService,
    runtimeState: () => ({
      storage: config.useMongo ? 'mongo' : 'memory',
      mongoConnected: Boolean(mongoConnection),
    }),
  });

  const server = app.listen(config.port, () => {
    console.log(`BugForge API listening on http://localhost:${config.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`Received ${signal}; shutting down BugForge API.`);
    server.close(async () => {
      await disconnectMongo();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((error) => {
  console.error('Failed to start BugForge API.');
  console.error(error);
  process.exit(1);
});