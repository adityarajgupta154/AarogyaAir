import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { LoadingSkeleton, ToastProvider, TooltipProvider } from '@/components/ui';
import { AuthProvider } from '@/context/AuthContext';
import { ProfileProvider } from '@/context/ProfileContext';

const AppShell = React.lazy(() =>
  import('@/components/layout/AppShell').then((m) => ({ default: m.AppShell })),
);
const LandingPage = React.lazy(() => import('./routes/LandingPage'));
const LoginPage = React.lazy(() =>
  import('./routes/AuthPages').then((m) => ({ default: m.LoginPage })),
);
const SignupPage = React.lazy(() =>
  import('./routes/AuthPages').then((m) => ({ default: m.SignupPage })),
);
const ResetPasswordPage = React.lazy(() =>
  import('./routes/AuthPages').then((m) => ({ default: m.ResetPasswordPage })),
);
const HomePage = React.lazy(() => import('./routes/Home'));
const ExposurePage = React.lazy(() => import('./routes/Exposure'));
const SmartRoutesPage = React.lazy(() => import('./routes/SmartRoutes'));
const AlertsPage = React.lazy(() => import('./routes/Alerts'));
const SimulatorPage = React.lazy(() => import('./routes/Simulator'));
const VoiceAssistantPage = React.lazy(() => import('./routes/VoiceAssistant'));
const SchoolModePage = React.lazy(() => import('./routes/SchoolMode'));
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
      <AuthProvider>
        <ProfileProvider>
          <TooltipProvider>
            <ToastProvider>
              <BrowserRouter>
                <React.Suspense
                  fallback={
                    <div className="mx-auto max-w-5xl space-y-6 p-6">
                      <LoadingSkeleton variant="dial" label="Loading screen" />
                      <LoadingSkeleton variant="card" label="Loading content" />
                    </div>
                  }
                >
                  <Routes>
                    {/* Public routes */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/signup" element={<SignupPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />

                    {/* Protected Application workspace (/app) */}
                    <Route
                      path="/app"
                      element={
                        <ProtectedRoute>
                          <AppShell />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<HomePage />} />
                      <Route path="exposure" element={<ExposurePage />} />
                      <Route path="routes" element={<SmartRoutesPage />} />
                      <Route path="alerts" element={<AlertsPage />} />
                      <Route path="simulator" element={<SimulatorPage />} />
                      <Route path="voice" element={<VoiceAssistantPage />} />
                      <Route path="school" element={<SchoolModePage />} />
                      <Route path="onboarding" element={<OnboardingPage />} />
                      <Route path="profile" element={<ProfilePage />} />
                      <Route path="indoor" element={<IndoorCoachPage />} />
                      <Route path="emissions" element={<EmissionsPage />} />
                      <Route path="community" element={<CommunityPage />} />
                      <Route path="settings" element={<SettingsPage />} />
                    </Route>

                    {/* Backward-compatible deep links */}
                    <Route
                      element={
                        <ProtectedRoute>
                          <AppShell />
                        </ProtectedRoute>
                      }
                    >
                      <Route path="/onboarding" element={<OnboardingPage />} />
                      <Route path="/exposure" element={<ExposurePage />} />
                      <Route path="/routes" element={<SmartRoutesPage />} />
                      <Route path="/alerts" element={<AlertsPage />} />
                      <Route path="/simulator" element={<SimulatorPage />} />
                      <Route path="/voice" element={<VoiceAssistantPage />} />
                      <Route path="/school" element={<SchoolModePage />} />
                      <Route path="/profile" element={<ProfilePage />} />
                      <Route path="/indoor" element={<IndoorCoachPage />} />
                      <Route path="/emissions" element={<EmissionsPage />} />
                      <Route path="/community" element={<CommunityPage />} />
                      <Route path="/settings" element={<SettingsPage />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </React.Suspense>
              </BrowserRouter>
            </ToastProvider>
          </TooltipProvider>
        </ProfileProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
