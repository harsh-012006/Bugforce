import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';

export function createTasksRouter(taskService) {
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (request, response) => {
      const tasks = await taskService.listTasks({
        status: request.query.status,
        priority: request.query.priority,
      });

      response.json({
        data: tasks,
        meta: {
          count: tasks.length,
        },
      });
    })
  );

  router.post(
    '/',
    asyncHandler(async (request, response) => {
      const task = await taskService.createTask(request.body);
      response.status(201).json({ data: task });
    })
  );

  router.patch(
    '/:taskId',
    asyncHandler(async (request, response) => {
      const task = await taskService.updateTask(request.params.taskId, request.body);
      response.json({ data: task });
    })
  );

  router.delete(
    '/:taskId',
    asyncHandler(async (request, response) => {
      const task = await taskService.deleteTask(request.params.taskId);
      response.status(200).json({ data: task });
    })
  );

  return router;
}