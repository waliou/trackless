import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from '../../types/errors.js';

export function errorHandler(
  error: FastifyError | AppError,
  request: FastifyRequest,
  reply: FastifyReply
): void {
  request.log.error(error);

  if (error instanceof AppError) {
    reply.status(error.statusCode).send({
      ok: false,
      error: {
        code: error.code,
        message: error.message,
      },
    });
    return;
  }

  if ('validation' in error && error.validation) {
    reply.status(400).send({
      ok: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: error.message,
      },
    });
    return;
  }

  reply.status(500).send({
    ok: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    },
  });
}
