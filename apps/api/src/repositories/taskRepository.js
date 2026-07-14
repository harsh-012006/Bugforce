import { TaskModel } from '../models/taskModel.js';

function toTaskResponse(task) {
  if (!task) {
    return null;
  }

  const source = typeof task.toObject === 'function' ? task.toObject() : task;

  return {
    id: String(source._id ?? source.id),
    title: source.title,
    description: source.description ?? '',
    status: source.status,
    priority: source.priority,
    dueDate: source.dueDate ?? null,
    createdAt: source.createdAt,
    updatedAt: source.updatedAt,
  };
}

function sortByUpdatedAtDescending(left, right) {
  return new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime();
}

export function createMongoTaskRepository(model = TaskModel) {
  return {
    async listTasks(filters = {}) {
      const query = {};

      if (filters.status) {
        query.status = filters.status;
      }

      if (filters.priority) {
        query.priority = filters.priority;
      }

      const tasks = await model.find(query).sort({ updatedAt: -1 });
      return tasks.map(toTaskResponse);
    },

    async getTaskById(id) {
      const task = await model.findById(id);
      return toTaskResponse(task);
    },

    async createTask(data) {
      const task = await model.create(data);
      return toTaskResponse(task);
    },

    async updateTask(id, changes) {
      const task = await model.findByIdAndUpdate(id, changes, {
        new: true,
        runValidators: true,
      });
      return toTaskResponse(task);
    },

    async deleteTask(id) {
      const task = await model.findByIdAndDelete(id);
      return toTaskResponse(task);
    },
  };
}

export function createInMemoryTaskRepository(seedTasks = []) {
  const tasks = new Map();

  function seedTask(task) {
    const now = new Date();
    const id = task.id || `${now.getTime()}-${Math.random().toString(36).slice(2, 10)}`;
    const stored = {
      id,
      title: task.title,
      description: task.description ?? '',
      status: task.status ?? 'todo',
      priority: task.priority ?? 'medium',
      dueDate: task.dueDate ?? null,
      createdAt: task.createdAt ?? now,
      updatedAt: task.updatedAt ?? now,
    };

    tasks.set(id, stored);
  }

  seedTasks.forEach(seedTask);

  return {
    async listTasks(filters = {}) {
      return [...tasks.values()]
        .filter((task) => !filters.status || task.status === filters.status)
        .filter((task) => !filters.priority || task.priority === filters.priority)
        .sort(sortByUpdatedAtDescending)
        .map((task) => ({ ...task }));
    },

    async getTaskById(id) {
      const task = tasks.get(id);
      return task ? { ...task } : null;
    },

    async createTask(data) {
      const now = new Date();
      const id = `${now.getTime()}-${Math.random().toString(36).slice(2, 10)}`;
      const task = {
        id,
        title: data.title,
        description: data.description ?? '',
        status: data.status ?? 'todo',
        priority: data.priority ?? 'medium',
        dueDate: data.dueDate ?? null,
        createdAt: now,
        updatedAt: now,
      };

      tasks.set(id, task);
      return { ...task };
    },

    async updateTask(id, changes) {
      const existing = tasks.get(id);

      if (!existing) {
        return null;
      }

      const updated = {
        ...existing,
        ...changes,
        updatedAt: new Date(),
      };

      tasks.set(id, updated);
      return { ...updated };
    },

    async deleteTask(id) {
      const existing = tasks.get(id);

      if (!existing) {
        return null;
      }

      tasks.delete(id);
      return { ...existing };
    },
  };
}