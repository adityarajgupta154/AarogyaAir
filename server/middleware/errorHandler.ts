import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { z } from 'zod';
import type { ErrorCodeSchema } from '../../src/contracts/api.js';
import type { ApiError } from '../../src/types/recommendation.js';
import { redactSecrets } from '../validation/env.js';

export type ApiErrorCode = z.infer<typeof ErrorCodeSchema>;

export function sendApiError(
  res: Response,
  status: number,
  code: ApiErrorCode,
  message: string,
): void {
  const body: ApiError = { error: { code, message } };
  res.status(status).json(body);
}

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const requestId = randomUUID().slice(0, 8);
  const startMs = Date.now();
  res.setHeader('X-Request-Id', requestId);

  res.on('finish', () => {
    if (process.env.NODE_ENV === 'test' || process.env.VITEST === 'true') {
      return;
    }
    const cleanPath = redactSecrets(req.originalUrl || req.url || '/').split('?')[0];
    const durationMs = Date.now() - startMs;
    console.info(
      `[http] req=${requestId} method=${req.method} path=${cleanPath} status=${res.statusCode} durationMs=${durationMs}`,
    );
  });

  next();
}

export function safeLogError(context: string, err: unknown): void {
  const message = err instanceof Error ? redactSecrets(err.message) : 'Unexpected error';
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
    sendApiError(res, 400, 'VALIDATION_ERROR', 'Malformed JSON request body.');
    return;
  }

  if (
    err instanceof Error &&
    'type' in err &&
    (err as { type?: string }).type === 'entity.too.large'
  ) {
    sendApiError(res, 413, 'VALIDATION_ERROR', 'Request payload exceeds maximum limit.');
    return;
  }

  safeLogError('server', err);
  sendApiError(
    res,
    500,
    'INTERNAL_ERROR',
    'Something went wrong. Please try again shortly.',
  );
}
