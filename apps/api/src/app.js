import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import { AppError, ValidationError } from './errors.js';
import { createHealthRouter } from './routes/health.js';
import { createTasksRouter } from './routes/tasks.js';

export function createApp({ taskService, runtimeState = () => ({}) }) {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json({ limit: '200kb' }));
  app.use(morgan('dev'));

  app.get('/', (_request, response) => {
    response.json({
      name: 'BugForge API',
      status: 'ready',
    });
  });

  app.use('/health', createHealthRouter(runtimeState));
  app.use('/api/tasks', createTasksRouter(taskService));

  app.use((request, response) => {
    response.status(404).json({
      message: `Route ${request.method} ${request.originalUrl} was not found.`,
    });
  });

  app.use((error, _request, response, _next) => {
    const statusCode = error instanceof AppError ? error.statusCode : 500;
    const payload = {
      message: error.message || 'Unexpected server error.',
    };

    if (error instanceof ValidationError && error.details) {
      payload.issues = error.details;
    }

    if (process.env.NODE_ENV !== 'production') {
      payload.error = error.name;
    }

    response.status(statusCode).json(payload);
  });

  return app;
}