import { ValidationError } from '../errors.js';

const allowedStatuses = new Set(['todo', 'in-progress', 'blocked', 'done']);
const allowedPriorities = new Set(['low', 'medium', 'high']);

function normalizeString(value) {
  return typeof value === 'string' ? value.trim() : value;
}

function setIssue(issues, field, message) {
  issues[field] = message;
}

function parseDate(value, issues, field) {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    setIssue(issues, field, 'dueDate must be a valid date string.');
    return null;
  }

  return parsed;
}

export function validateTaskInput(input = {}, { partial = false } = {}) {
  const issues = {};
  const normalized = {};

  const titleProvided = Object.hasOwn(input, 'title');
  const descriptionProvided = Object.hasOwn(input, 'description');
  const statusProvided = Object.hasOwn(input, 'status');
  const priorityProvided = Object.hasOwn(input, 'priority');
  const dueDateProvided = Object.hasOwn(input, 'dueDate');

  if (!partial || titleProvided) {
    const title = normalizeString(input.title);

    if (!title) {
      setIssue(issues, 'title', 'Title is required.');
    } else if (title.length > 120) {
      setIssue(issues, 'title', 'Title must be 120 characters or fewer.');
    } else {
      normalized.title = title;
    }
  }

  if (!partial || descriptionProvided) {
    const description = normalizeString(input.description ?? '');

    if (typeof description !== 'string') {
      setIssue(issues, 'description', 'Description must be a string.');
    } else if (description.length > 1000) {
      setIssue(issues, 'description', 'Description must be 1000 characters or fewer.');
    } else {
      normalized.description = description;
    }
  }

  if (!partial || statusProvided) {
    const status = normalizeString(input.status ?? 'todo');

    if (!allowedStatuses.has(status)) {
      setIssue(issues, 'status', 'Status must be one of todo, in-progress, blocked, or done.');
    } else {
      normalized.status = status;
    }
  }

  if (!partial || priorityProvided) {
    const priority = normalizeString(input.priority ?? 'medium');

    if (!allowedPriorities.has(priority)) {
      setIssue(issues, 'priority', 'Priority must be one of low, medium, or high.');
    } else {
      normalized.priority = priority;
    }
  }

  if (!partial || dueDateProvided) {
    if (input.dueDate === null || input.dueDate === '' || input.dueDate === undefined) {
      normalized.dueDate = null;
    } else {
      const parsedDate = parseDate(input.dueDate, issues, 'dueDate');

      if (parsedDate) {
        normalized.dueDate = parsedDate;
      }
    }
  }

  if (Object.keys(issues).length > 0) {
    throw new ValidationError('Task payload is invalid.', issues);
  }

  return normalized;
}

export function validateTaskFilters(query = {}) {
  const filters = {};

  if (query.status !== undefined) {
    const status = normalizeString(query.status);

    if (!allowedStatuses.has(status)) {
      throw new ValidationError('Invalid status filter.', {
        status: 'Status must be one of todo, in-progress, blocked, or done.',
      });
    }

    filters.status = status;
  }

  if (query.priority !== undefined) {
    const priority = normalizeString(query.priority);

    if (!allowedPriorities.has(priority)) {
      throw new ValidationError('Invalid priority filter.', {
        priority: 'Priority must be one of low, medium, or high.',
      });
    }

    filters.priority = priority;
  }

  return filters;
}