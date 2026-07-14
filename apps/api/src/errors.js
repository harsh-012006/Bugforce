export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export class ValidationError extends AppError {
  constructor(message, issues) {
    super(message, 400, issues);
  }
}

export class NotFoundError extends AppError {
  constructor(message) {
    super(message, 404);
  }
}