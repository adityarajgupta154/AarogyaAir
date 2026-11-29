import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ImpactCard } from '../../src/components/emissions/ImpactCard.js';
import { LowEmissionChoices } from '../../src/components/emissions/LowEmissionChoices.js';

describe('emission UI components', () => {
  it('renders ImpactCard with before/after comparison, estimated label, and expandable assumptions', () => {
    const html = renderToStaticMarkup(
      React.createElement(ImpactCard, {
        alternative: {
          currentMode: 'petrol_car',
          suggestedMode: 'public_transport',
          distanceKm: 6,
          estimatedCo2eCurrentKg: 1.15,
          estimatedCo2eSuggestedKg: 0.24,
          estimatedCo2eSavedKg: 0.91,
          estimatedFuelSavedLiters: 0.5,
          directImpact: 'Reduces solo tailpipe emissions for a 6 km trip.',
          assumptions: ['Approx. petrol car factor: 192 g CO2e/km (IPCC).'],
        },
      }),
    );
    expect(html).toContain('0.91 kg');
    expect(html).toContain('Approx.');
    expect(html).toContain('aria-expanded');
    expect(html).toContain('192 g CO2e/km');
  });

  it('renders LowEmissionChoices with visible form labels and safety notice during Poor AQI', () => {
    const html = renderToStaticMarkup(
      React.createElement(LowEmissionChoices, {
        currentAqi: 320,
        aqiCategory: 'very_poor',
      }),
    );
    expect(html).toContain('<label');
    expect(html).toContain('Very Poor');
    expect(html).toContain('Public transport');
  });
});
