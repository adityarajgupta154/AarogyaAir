import * as React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { LoadingSkeleton } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';

export interface ProtectedRouteProps {
  children: React.ReactElement;
}

/**
 * Protects authenticated app workspace routes when Firebase Auth is configured.
 * Allows explicit Guest Demo sessions and falls back cleanly when Firebase API keys are unset.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps): React.ReactElement {
  const { user, loading, isConfigured, isDemoSession } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 p-6">
        <LoadingSkeleton variant="dial" label="Checking session" />
      </div>
    );
  }

  if (isConfigured && !user && !isDemoSession) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}
