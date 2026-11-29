import type { NextFunction, Request, Response } from 'express';
import type { ApiError } from '../../src/types/recommendation.js';
import { redactSecrets } from '../validation/env.js';

export function safeLogError(context: string, err: unknown): void {
  const message =
    err instanceof Error ? redactSecrets(err.message) : 'Unexpected error';
  const name = err instanceof Error ? err.name : 'UnknownError';
  console.error(`[${context}] ${name}: ${message}`);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    const body: ApiError = {
      error: 'Malformed JSON request body.',
      code: 'VALIDATION_ERROR',
    };
    res.status(400).json(body);
    return;
  }

  safeLogError('server', err);
  const body: ApiError = {
    error: 'Something went wrong. Please try again shortly.',
    code: 'INTERNAL_ERROR',
  };
  res.status(500).json(body);
}
