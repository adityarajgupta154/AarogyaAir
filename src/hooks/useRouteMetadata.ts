import * as React from 'react';
import { useLocation } from 'react-router-dom';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'AarogyaAir — Breathe Smarter. Live Better.',
  '/login': 'Sign In — AarogyaAir',
  '/signup': 'Create Account — AarogyaAir',
  '/reset-password': 'Reset Password — AarogyaAir',
  '/app': 'Daily Protection Plan — AarogyaAir',
  '/app/exposure': 'Personal Exposure Intelligence — AarogyaAir',
  '/app/routes': 'Pollution-Aware Smart Routes — AarogyaAir',
  '/app/alerts': 'Predictive Air Alerts — AarogyaAir',
  '/app/simulator': 'What-If Environmental Simulator — AarogyaAir',
  '/app/voice': 'Voice AI Copilot — AarogyaAir',
  '/app/school': 'School & Institutional Mode — AarogyaAir',
  '/app/onboarding': 'Location Setup — AarogyaAir',
  '/app/profile': 'Household Profile — AarogyaAir',
  '/app/indoor': 'Indoor Air Coach — AarogyaAir',
  '/app/emissions': 'Low-Emission Choices — AarogyaAir',
  '/app/community': 'Community Advisory Builder — AarogyaAir',
  '/app/settings': 'Settings & Privacy — AarogyaAir',
};

/**
 * Sets a unique accessible `<title>` on each route and shifts focus cleanly to
 * the route's main `<h1>` after client navigation for screen-reader and keyboard users.
 */
export function useRouteMetadata(): void {
  const { pathname } = useLocation();
  const isFirstRender = React.useRef(true);

  React.useEffect(() => {
    const title = ROUTE_TITLES[pathname] ?? 'AarogyaAir — Family Air Quality Copilot';
    document.title = title;

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const frame = requestAnimationFrame(() => {
      const heading = document.querySelector<HTMLElement>('main h1, h1');
      if (heading) {
        if (!heading.hasAttribute('tabindex')) {
          heading.setAttribute('tabindex', '-1');
        }
        heading.focus({ preventScroll: false });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
}
