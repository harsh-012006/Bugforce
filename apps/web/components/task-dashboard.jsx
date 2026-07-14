'use client';

import { useEffect, useState } from 'react';
import { taskApi } from '../lib/api';

const initialForm = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'todo',
  dueDate: '',
};

function countBy(tasks, key, value) {
  return tasks.filter((task) => task[key] === value).length;
}

function formatDueDate(value) {
  if (!value) {
    return 'No due date';
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
  }).format(new Date(value));
}

export default function TaskDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingTaskId, setSavingTaskId] = useState(null);
  const [message, setMessage] = useState('');
  const [messageTone, setMessageTone] = useState('info');
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    let active = true;

    async function loadTasks() {
      try {
        setLoading(true);
        const result = await taskApi.listTasks();

        if (active) {
          setTasks(result.data);
          setMessage(`Loaded ${result.meta.count} tasks.`);
          setMessageTone('info');
        }
      } catch (error) {
        if (active) {
          setMessage(error.message || 'Unable to load tasks.');
          setMessageTone('error');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTasks();

    return () => {
      active = false;
    };
  }, []);

  async function refreshTasks(nextMessage) {
    const result = await taskApi.listTasks();
    setTasks(result.data);
    setMessage(nextMessage || `Loaded ${result.meta.count} tasks.`);
    setMessageTone('info');
  }

  async function handleCreateTask(event) {
    event.preventDefault();

    if (!form.title.trim()) {
      setMessage('Title is required before creating a task.');
      setMessageTone('error');
      return;
    }

    try {
      setSavingTaskId('create');
      const payload = {
        ...form,
        dueDate: form.dueDate || null,
      };
      await taskApi.createTask(payload);
      setForm(initialForm);
      await refreshTasks('Task created successfully.');
    } catch (error) {
      setMessage(error.payload?.message || error.message || 'Unable to create task.');
      setMessageTone('error');
    } finally {
      setSavingTaskId(null);
    }
  }

  async function handleStatusChange(taskId, status) {
    try {
      setSavingTaskId(taskId);
      await taskApi.updateTask(taskId, { status });
      await refreshTasks('Task status updated.');
    } catch (error) {
      setMessage(error.payload?.message || error.message || 'Unable to update task.');
      setMessageTone('error');
    } finally {
      setSavingTaskId(null);
    }
  }

  async function handleDeleteTask(taskId) {
    try {
      setSavingTaskId(taskId);
      await taskApi.deleteTask(taskId);
      await refreshTasks('Task removed.');
    } catch (error) {
      setMessage(error.payload?.message || error.message || 'Unable to delete task.');
      setMessageTone('error');
    } finally {
      setSavingTaskId(null);
    }
  }

  return (
    <section className="dashboard-shell">
      <div className="summary-grid">
        <article className="metric-card">
          <div className="metric-label">Total</div>
          <div className="metric-value">{tasks.length}</div>
          <div className="metric-note">Active work items currently in the system.</div>
        </article>
        <article className="metric-card">
          <div className="metric-label">Todo</div>
          <div className="metric-value">{countBy(tasks, 'status', 'todo')}</div>
          <div className="metric-note">Ready to be picked up by the team.</div>
        </article>
        <article className="metric-card">
          <div className="metric-label">In progress</div>
          <div className="metric-value">{countBy(tasks, 'status', 'in-progress')}</div>
          <div className="metric-note">Work currently in flight.</div>
        </article>
        <article className="metric-card">
          <div className="metric-label">Blocked</div>
          <div className="metric-value">{countBy(tasks, 'status', 'blocked')}</div>
          <div className="metric-note">Issues that need resolution before progress resumes.</div>
        </article>
      </div>

      <div className="workspace-grid">
        <aside className="panel">
          <h2>Create a task</h2>
          <form className="task-form" onSubmit={handleCreateTask}>
            <div className="form-field">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                placeholder="Investigate auth timeout regression"
              />
            </div>

            <div className="form-field">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({ ...current, description: event.target.value }))
                }
                placeholder="Write the investigation notes and expected outcome."
              />
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="priority">Priority</label>
                <select
                  id="priority"
                  value={form.priority}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, priority: event.target.value }))
                  }
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  value={form.status}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, status: event.target.value }))
                  }
                >
                  <option value="todo">Todo</option>
                  <option value="in-progress">In progress</option>
                  <option value="blocked">Blocked</option>
                  <option value="done">Done</option>
                </select>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="dueDate">Due date</label>
              <input
                id="dueDate"
                type="date"
                value={form.dueDate}
                onChange={(event) =>
                  setForm((current) => ({ ...current, dueDate: event.target.value }))
                }
              />
            </div>

            <div className="action-row">
              <button className="button" type="submit" disabled={savingTaskId === 'create'}>
                {savingTaskId === 'create' ? 'Creating...' : 'Create task'}
              </button>
              <button
                className="button-secondary"
                type="button"
                onClick={() => setForm(initialForm)}
              >
                Reset
              </button>
            </div>
          </form>
          <div className="status-banner" data-tone={messageTone} aria-live="polite">
            {message}
          </div>
        </aside>

        <section className="panel">
          <h3>Current tasks</h3>
          {loading ? (
            <div className="empty-state">Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">No tasks yet. Create one to start tracking work.</div>
          ) : (
            <div className="task-list">
              {tasks.map((task) => (
                <article className="task-card" key={task.id}>
                  <header>
                    <div>
                      <h4 className="task-title">{task.title}</h4>
                      <p className="task-description">{task.description || 'No description provided.'}</p>
                    </div>
                    <span className="pill" data-status={task.status}>
                      {task.status}
                    </span>
                  </header>

                  <div className="task-meta">
                    <span className="pill">Priority: {task.priority}</span>
                    <span className="pill">Due: {formatDueDate(task.dueDate)}</span>
                    <span className="pill">Updated: {formatDueDate(task.updatedAt)}</span>
                  </div>

                  <div className="task-controls">
                    <select
                      className="task-select"
                      value={task.status}
                      onChange={(event) => handleStatusChange(task.id, event.target.value)}
                      disabled={savingTaskId === task.id}
                      aria-label={`Change status for ${task.title}`}
                    >
                      <option value="todo">Todo</option>
                      <option value="in-progress">In progress</option>
                      <option value="blocked">Blocked</option>
                      <option value="done">Done</option>
                    </select>

                    <button
                      className="button-danger"
                      type="button"
                      onClick={() => handleDeleteTask(task.id)}
                      disabled={savingTaskId === task.id}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}