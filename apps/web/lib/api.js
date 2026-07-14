const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(payload.message || 'Request failed.');
    error.payload = payload;
    error.status = response.status;
    throw error;
  }

  return payload;
}

export const taskApi = {
  listTasks() {
    return request('/api/tasks');
  },

  createTask(body) {
    return request('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  updateTask(taskId, body) {
    return request(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },

  deleteTask(taskId) {
    return request(`/api/tasks/${taskId}`, {
      method: 'DELETE',
    });
  },
};