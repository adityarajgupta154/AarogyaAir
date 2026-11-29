import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { IndoorSourceChecklist } from '../../src/components/indoor/IndoorSourceChecklist.js';
import { PurifierSizer } from '../../src/components/indoor/PurifierSizer.js';
import { VentilationAdvisor } from '../../src/components/indoor/VentilationAdvisor.js';

describe('indoor UI components accessibility and localization', () => {
  it('renders PurifierSizer with visible form labels, CADR visual, and Hindi copy', () => {
    const html = renderToStaticMarkup(
      React.createElement(PurifierSizer, { lang: 'hi' }),
    );
    expect(html).toContain('<label');
    expect(html).toContain('80 CFM');
    expect(html).toContain('ओज़ोन');
  });

  it('renders VentilationAdvisor with closed-window warning during Poor AQI and clean window timing', () => {
    const html = renderToStaticMarkup(
      React.createElement(VentilationAdvisor, {
        currentAqi: 285,
        aqiCategory: 'poor',
        ventilationWindow: {
          start: '2026-11-29T12:00:00+05:30',
          end: '2026-11-29T13:00:00+05:30',
          expectedAqi: 78,
        },
      }),
    );
    expect(html).toContain('Keep windows closed');
    expect(html).toContain('78');
  });

  it('renders IndoorSourceChecklist with accessible checkbox switches and ozone warning', () => {
    const html = renderToStaticMarkup(
      React.createElement(IndoorSourceChecklist, { lang: 'en' }),
    );
    expect(html).toContain('role="switch"');
    expect(html).toContain('No indoor smoking');
    expect(html).toContain('ozone');
  });
});
