export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode: number = 500,
    public readonly isOperational: boolean = true
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR', 400);
    this.name = 'ValidationError';
  }
}

export class SignatureError extends AppError {
  constructor() {
    super('Invalid LINE signature', 'SIGNATURE_ERROR', 401);
    this.name = 'SignatureError';
  }
}

export class LineApiError extends AppError {
  constructor(
    message: string,
    public readonly lineErrorCode?: string
  ) {
    super(message, 'LINE_API_ERROR', 502);
    this.name = 'LineApiError';
  }
}

export class ConfigError extends AppError {
  constructor(message: string) {
    super(message, 'CONFIG_ERROR', 500, false);
    this.name = 'ConfigError';
  }
}
