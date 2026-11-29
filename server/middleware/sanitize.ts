import type { NextFunction, Request, Response } from 'express';

function cleanString(value: string): string {
  // Remove HTML angle brackets and non-printable control chars while keeping \n and \t.
  let cleaned = '';
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code === 60 || code === 62) continue; // < and >
    if ((code < 32 && code !== 9 && code !== 10) || code === 127) continue;
    cleaned += value[i];
  }
  return cleaned.trim();
}

function sanitizeValue(value: unknown): unknown {
  if (typeof value === 'string') {
    return cleanString(value);
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = sanitizeValue(v);
    }
    return out;
  }
  return value;
}

export function sanitizeRequest(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    for (const [key, val] of Object.entries(req.query)) {
      if (typeof val === 'string') {
        req.query[key] = cleanString(val);
      }
    }
  }
  next();
}
