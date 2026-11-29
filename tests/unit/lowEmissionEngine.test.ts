import { describe, expect, it } from 'vitest';
import { suggestLowEmissionAlternatives } from '../../server/services/lowEmissionEngine.js';

describe('lowEmissionEngine', () => {
  it('suggests walking/cycling for short trips when AQI is Good or Satisfactory', () => {
    const result = suggestLowEmissionAlternatives({
      currentMode: 'petrol_car',
      distanceKm: 2,
      tripPurpose: 'grocery',
      currentAqi: 45,
      aqiCategory: 'good',
    });

    const modes = result.alternatives.map((a) => a.suggestedMode);
    expect(modes).toContain('walking');
    expect(modes).toContain('cycling');
    expect(result.safetyNote).toBeUndefined();
  });

  it('suppresses walking and cycling during Poor or Severe pollution and advises protected travel', () => {
    const poor = suggestLowEmissionAlternatives({
      currentMode: 'petrol_car',
      distanceKm: 2,
      tripPurpose: 'errand',
      currentAqi: 285,
      aqiCategory: 'poor',
    });

    const poorModes = poor.alternatives.map((a) => a.suggestedMode);
    expect(poorModes).not.toContain('walking');
    expect(poorModes).not.toContain('cycling');
    expect(poorModes).toContain('public_transport');
    expect(poorModes).toContain('carpool');
    expect(poor.safetyNote).toMatch(/poor/i);

    const severe = suggestLowEmissionAlternatives({
      currentMode: 'two_wheeler',
      distanceKm: 5,
      tripPurpose: 'commute',
      currentAqi: 420,
      aqiCategory: 'severe',
    });
    expect(severe.safetyNote).toMatch(/delay|essential/i);
  });

  it('includes combine errands, anti-idling, and open waste burning guidance', () => {
    const result = suggestLowEmissionAlternatives({
      currentMode: 'petrol_car',
      distanceKm: 6,
      tripPurpose: 'errands',
      currentAqi: 180,
      aqiCategory: 'moderate',
    });

    const tips = result.routineTips.join(' ').toLowerCase();
    expect(tips).toContain('combine errands');
    expect(tips).toContain('idling');
    expect(tips).toContain('waste burning');
  });
});
