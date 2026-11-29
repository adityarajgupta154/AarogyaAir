import type { NextFunction, Request, Response } from 'express';
import type { ApiError } from '../../src/types/recommendation.js';

export interface RateLimiterOptions {
  windowMs: number;
  max: number;
}

interface Bucket {
  count: number;
  resetAtMs: number;
}

export function createRateLimiter(options: RateLimiterOptions) {
  const buckets = new Map<string, Bucket>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const existing = buckets.get(key);

    if (!existing || now >= existing.resetAtMs) {
      const resetAtMs = now + options.windowMs;
      buckets.set(key, { count: 1, resetAtMs });
      res.setHeader('X-RateLimit-Limit', String(options.max));
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, options.max - 1)));
      next();
      return;
    }

    existing.count += 1;
    const remaining = Math.max(0, options.max - existing.count);
    res.setHeader('X-RateLimit-Limit', String(options.max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (existing.count > options.max) {
      const retryAfterSec = Math.max(
        1,
        Math.ceil((existing.resetAtMs - now) / 1000),
      );
      res.setHeader('Retry-After', String(retryAfterSec));
      const body: ApiError = {
        error: 'Too many requests. Please try again shortly.',
        code: 'RATE_LIMITED',
      };
      res.status(429).json(body);
      return;
    }

    next();
  };
}
