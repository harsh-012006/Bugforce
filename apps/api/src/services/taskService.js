import { NotFoundError } from '../errors.js';
import { validateTaskFilters, validateTaskInput } from '../validation/task.js';

export function createTaskService(repository) {
  return {
    async listTasks(filters = {}) {
      return repository.listTasks(validateTaskFilters(filters));
    },

    async createTask(payload) {
      const data = validateTaskInput(payload, { partial: false });
      return repository.createTask(data);
    },

    async updateTask(id, payload) {
      const changes = validateTaskInput(payload, { partial: true });
      const updatedTask = await repository.updateTask(id, changes);

      if (!updatedTask) {
        throw new NotFoundError(`Task ${id} was not found.`);
      }

      return updatedTask;
    },

    async deleteTask(id) {
      const deletedTask = await repository.deleteTask(id);

      if (!deletedTask) {
        throw new NotFoundError(`Task ${id} was not found.`);
      }

      return deletedTask;
    },
  };
}