import type { NextFunction, Request, Response } from 'express';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { sendApiError } from './errorHandler.js';

export interface AuthContext {
  uid: string;
  email?: string;
  isAuthenticated: boolean;
}

const requestAuthMap = new WeakMap<Request, AuthContext>();

const FIREBASE_JWKS_URL = new URL(
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
);

let cachedJwks: ReturnType<typeof createRemoteJWKSet> | null = null;

function getFirebaseJwks() {
  if (!cachedJwks) {
    cachedJwks = createRemoteJWKSet(FIREBASE_JWKS_URL);
  }
  return cachedJwks;
}

export type TokenVerifier = (
  token: string,
  projectId: string,
) => Promise<{ uid: string; email?: string }>;

export async function verifyFirebaseIdToken(
  token: string,
  projectId: string,
): Promise<{ uid: string; email?: string }> {
  const expectedIssuer = `https://securetoken.google.com/${projectId}`;
  const { payload } = await jwtVerify(token, getFirebaseJwks(), {
    issuer: expectedIssuer,
    audience: projectId,
    algorithms: ['RS256'],
  });

  if (typeof payload.sub !== 'string' || payload.sub.trim().length === 0) {
    throw new Error('Firebase token missing subject claim.');
  }

  return {
    uid: payload.sub,
    email: typeof payload.email === 'string' ? payload.email : undefined,
  };
}

export interface AuthMiddlewareOptions {
  projectId?: string;
  verifyToken?: TokenVerifier;
  authProvider?: 'firebase' | 'mock';
  allowGuestDemo?: boolean;
}

function sanitizeDemoSession(raw: string | undefined): string {
  if (!raw) return 'guest_default';
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  return cleaned ? `guest_${cleaned}` : 'guest_default';
}

function sanitizeMockUid(raw: string | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  return cleaned || null;
}

async function resolveBearerIdentity(
  authHeader: string,
  projectId: string,
  verifyToken: TokenVerifier,
  authProvider: 'firebase' | 'mock',
): Promise<AuthContext | null> {
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  const rawToken = match?.[1];
  if (!rawToken) return null;

  if (authProvider === 'mock' && rawToken.startsWith('mock_')) {
    const uid = sanitizeMockUid(rawToken);
    return uid ? { uid, isAuthenticated: true } : null;
  }

  try {
    const verified = await verifyToken(rawToken, projectId);
    return { uid: verified.uid, email: verified.email, isAuthenticated: true };
  } catch {
    return null;
  }
}

export function createAuthMiddleware(options: AuthMiddlewareOptions = {}) {
  const projectId =
    options.projectId ?? process.env.FIREBASE_PROJECT_ID ?? 'aarogyaair-8e41a';
  const verifyToken = options.verifyToken ?? verifyFirebaseIdToken;
  const authProvider =
    options.authProvider ?? (process.env.AUTH_PROVIDER === 'mock' ? 'mock' : 'firebase');
  const allowGuestDemo =
    options.allowGuestDemo ?? process.env.ALLOW_GUEST_DEMO !== 'false';

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const resolved = await resolveBearerIdentity(
        authHeader,
        projectId,
        verifyToken,
        authProvider,
      );
      if (!resolved) {
        sendApiError(
          res,
          401,
          'INVALID_TOKEN',
          'Invalid or expired authentication token.',
        );
        return;
      }
      requestAuthMap.set(req, resolved);
      next();
      return;
    }

    if (authProvider === 'mock') {
      const mockUid = sanitizeMockUid(
        typeof req.headers['x-mock-uid'] === 'string'
          ? req.headers['x-mock-uid']
          : undefined,
      );
      if (mockUid) {
        requestAuthMap.set(req, { uid: mockUid, isAuthenticated: true });
        next();
        return;
      }
    }

    if (!allowGuestDemo) {
      sendApiError(
        res,
        401,
        'UNAUTHORIZED',
        'Authentication is required for this endpoint.',
      );
      return;
    }

    const demoHeader =
      typeof req.headers['x-demo-session'] === 'string'
        ? req.headers['x-demo-session']
        : undefined;
    requestAuthMap.set(req, {
      uid: sanitizeDemoSession(demoHeader),
      isAuthenticated: false,
    });
    next();
  };
}

export function requireAuthenticatedUser(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const auth = requestAuthMap.get(req);
  if (!auth?.isAuthenticated) {
    sendApiError(
      res,
      401,
      'UNAUTHORIZED',
      'Sign in with an AarogyaAir account to perform this action.',
    );
    return;
  }
  next();
}

export function getAuthContext(req: Request): AuthContext {
  return (
    requestAuthMap.get(req) ?? {
      uid: 'guest_default',
      isAuthenticated: false,
    }
  );
}

export function getCallerUid(req: Request): string {
  return getAuthContext(req).uid;
}
