import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../app.js';
import { createInMemoryTaskRepository } from '../repositories/taskRepository.js';
import { createTaskService } from '../services/taskService.js';

async function startServer() {
  const repository = createInMemoryTaskRepository([
    {
      id: 'task-1',
      title: 'Ship the bug tracker',
      description: 'Initial task for assessment smoke testing.',
      status: 'todo',
      priority: 'high',
      createdAt: new Date('2026-07-01T00:00:00.000Z'),
      updatedAt: new Date('2026-07-01T00:00:00.000Z'),
    },
  ]);

  const app = createApp({ taskService: createTaskService(repository) });
  const server = app.listen(0);
  await once(server, 'listening');
  const address = server.address();

  return {
    server,
    baseUrl: `http://127.0.0.1:${address.port}`,
  };
}

test('health endpoint responds with runtime details', async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.service, 'bugforge-api');
  } finally {
    server.close();
  }
});

test('task lifecycle works over HTTP', async () => {
  const { server, baseUrl } = await startServer();

  try {
    const listResponse = await fetch(`${baseUrl}/api/tasks`);
    const listBody = await listResponse.json();

    assert.equal(listResponse.status, 200);
    assert.equal(listBody.meta.count, 1);

    const createResponse = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'Review the release checklist',
        description: 'Confirm the submission artifacts are present.',
        priority: 'medium',
      }),
    });
    const createdBody = await createResponse.json();

    assert.equal(createResponse.status, 201);
    assert.equal(createdBody.data.title, 'Review the release checklist');

    const updateResponse = await fetch(`${baseUrl}/api/tasks/${createdBody.data.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: 'done' }),
    });
    const updatedBody = await updateResponse.json();

    assert.equal(updateResponse.status, 200);
    assert.equal(updatedBody.data.status, 'done');

    const deleteResponse = await fetch(`${baseUrl}/api/tasks/${createdBody.data.id}`, {
      method: 'DELETE',
    });

    assert.equal(deleteResponse.status, 200);
  } finally {
    server.close();
  }
});

test('task validation returns a structured 400 error', async () => {
  const { server, baseUrl } = await startServer();

  try {
    const response = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title: '' }),
    });

    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.message, 'Task payload is invalid.');
    assert.ok(body.issues.title);
  } finally {
    server.close();
  }
});