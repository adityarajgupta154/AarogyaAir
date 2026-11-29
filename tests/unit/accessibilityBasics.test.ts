import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AirSafetyDial } from '../../src/components/air-status/AirSafetyDial.js';
import { RiskTimeline } from '../../src/components/plan/RiskTimeline.js';
import { ToastProvider, TooltipProvider } from '../../src/components/ui/index.js';
import { ProfileProvider } from '../../src/context/ProfileContext.js';
import OnboardingPage from '../../src/routes/Onboarding.js';
import ProfilePage from '../../src/routes/Profile.js';
import SettingsPage from '../../src/routes/Settings.js';
import LandingPage from '../../src/routes/LandingPage.js';
import { LoginPage, SignupPage } from '../../src/routes/AuthPages.js';
import ExposurePage from '../../src/routes/Exposure.js';
import SmartRoutesPage from '../../src/routes/SmartRoutes.js';
import AlertsPage from '../../src/routes/Alerts.js';
import SimulatorPage from '../../src/routes/Simulator.js';
import VoiceAssistantPage from '../../src/routes/VoiceAssistant.js';
import SchoolModePage from '../../src/routes/SchoolMode.js';
import type { Recommendation } from '../../src/types/recommendation.js';

function renderWithProviders(element: React.ReactElement): string {
  const client = new QueryClient();
  return renderToStaticMarkup(
    React.createElement(
      QueryClientProvider,
      { client },
      React.createElement(
        ProfileProvider,
        null,
        React.createElement(
          TooltipProvider,
          null,
          React.createElement(
            ToastProvider,
            null,
            React.createElement(MemoryRouter, null, element),
          ),
        ),
      ),
    ),
  );
}

describe('accessibility basics across core views', () => {
  it('renders AirSafetyDial with ARIA live region and screen-reader AQI summary', () => {
    const html = renderToStaticMarkup(
      React.createElement(AirSafetyDial, {
        aqi: 285,
        category: 'poor',
        pm25: 115,
        pm10: 220,
        locationLabel: 'Dwarka, New Delhi',
        grapStage: 'stage_1',
        nextSafeWindowLabel: '2:00 PM – 4:00 PM',
      }),
    );
    expect(html).toContain('aria-label="Current air quality status"');
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('285');
  });

  it('renders RiskTimeline with semantic list, keyboard focusable items, and expandable card controls', () => {
    const rec: Recommendation = {
      id: 'rec-1',
      actionId: 'delay_outdoor_activity',
      timeWindow: 'Now – 11:00 AM',
      title: 'Delay outdoor exercise',
      action: 'Wait until midday window.',
      reason: 'PM2.5 is elevated.',
      impact: 'Reduces inhalation exposure.',
      confidence: 'high',
      category: 'outdoor_activity',
      evidenceLinks: ['https://cpcb.nic.in/AQI_Bulletin.html'],
    };

    const html = renderToStaticMarkup(
      React.createElement(RiskTimeline, {
        recommendations: [rec],
        activeRecommendationId: 'rec-1',
      }),
    );
    expect(html).toContain('<ol');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('<article');
    expect(html).toContain('aria-expanded="false"');
  });

  it('renders Onboarding, Profile, and Settings pages with semantic headings, labels, and safe links', () => {
    const onboardingHtml = renderWithProviders(React.createElement(OnboardingPage));
    expect(onboardingHtml).toContain('<h1');
    expect(onboardingHtml).toContain('<label');
    expect(onboardingHtml).toContain('Try Delhi family demo');

    const profileHtml = renderWithProviders(React.createElement(ProfilePage));
    expect(profileHtml).toContain('<h1');
    expect(profileHtml).toContain('role="switch"');
    expect(profileHtml).toContain('Save household profile');

    const settingsHtml = renderWithProviders(React.createElement(SettingsPage));
    expect(settingsHtml).toContain('<h1');
    expect(settingsHtml).toContain('rel="noopener noreferrer"');
  });

  it('renders public LandingPage and Auth pages with clear headings, labels, and disclaimers', () => {
    const landingHtml = renderWithProviders(React.createElement(LandingPage));
    expect(landingHtml).toContain('Breathe Smarter. Live Better.');
    expect(landingHtml).toContain('Illustrative Preview');
    expect(landingHtml).toContain('Medical Disclaimer:');
    expect(landingHtml).toContain('Available now');

    const loginHtml = renderWithProviders(React.createElement(LoginPage));
    expect(loginHtml).toContain('<h1');
    expect(loginHtml).toContain('Email address');

    const signupHtml = renderWithProviders(React.createElement(SignupPage));
    expect(signupHtml).toContain('Create your AarogyaAir account');
  });

  it('renders all 6 new 2.1 modules with semantic headings and accessible structure', () => {
    const pages = [
      ExposurePage,
      SmartRoutesPage,
      AlertsPage,
      SimulatorPage,
      VoiceAssistantPage,
      SchoolModePage,
    ];
    for (const PageComp of pages) {
      const html = renderWithProviders(React.createElement(PageComp));
      expect(html).toContain('<h1');
    }
  });
});
