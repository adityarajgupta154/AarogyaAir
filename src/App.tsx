import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { LoadingSkeleton, ToastProvider, TooltipProvider } from '@/components/ui';
import { ProfileProvider } from '@/context/ProfileContext';

const HomePage = React.lazy(() => import('./routes/Home'));
const OnboardingPage = React.lazy(() => import('./routes/Onboarding'));
const ProfilePage = React.lazy(() => import('./routes/Profile'));
const IndoorCoachPage = React.lazy(() => import('./routes/IndoorCoach'));
const EmissionsPage = React.lazy(() => import('./routes/Emissions'));
const CommunityPage = React.lazy(() => import('./routes/Community'));
const SettingsPage = React.lazy(() => import('./routes/Settings'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
});

export function App(): React.ReactElement {
  return (
    <QueryClientProvider client={queryClient}>
      <ProfileProvider>
        <TooltipProvider>
          <ToastProvider>
            <BrowserRouter>
              <React.Suspense
                fallback={
                  <div className="mx-auto max-w-5xl p-6 space-y-6">
                    <LoadingSkeleton variant="dial" label="Loading screen" />
                    <LoadingSkeleton variant="card" label="Loading content" />
                  </div>
                }
              >
                <Routes>
                  <Route element={<AppShell />}>
                    <Route index element={<HomePage />} />
                    <Route path="onboarding" element={<OnboardingPage />} />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="indoor" element={<IndoorCoachPage />} />
                    <Route path="emissions" element={<EmissionsPage />} />
                    <Route path="community" element={<CommunityPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Route>
                </Routes>
              </React.Suspense>
            </BrowserRouter>
          </ToastProvider>
        </TooltipProvider>
      </ProfileProvider>
    </QueryClientProvider>
  );
}
