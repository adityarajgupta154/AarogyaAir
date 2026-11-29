import { describe, expect, it } from 'vitest';
import {
  calculateIdlingEstimate,
  calculateModeShiftEstimate,
} from '../../server/services/emissionCalculator.js';

describe('emissionCalculator', () => {
  it('calculates approximate CO2e and fuel savings for a 6 km petrol car to metro shift', () => {
    const estimate = calculateModeShiftEstimate('petrol_car', 'public_transport', 6);
    expect(estimate.estimatedCo2eCurrentKg).toBeCloseTo(1.15, 2);
    expect(estimate.estimatedCo2eSuggestedKg).toBeCloseTo(0.24, 2);
    expect(estimate.estimatedCo2eSavedKg).toBeCloseTo(0.91, 2);
    expect(estimate.estimatedFuelSavedLiters).toBeCloseTo(0.5, 2);
    expect(estimate.assumptions.length).toBeGreaterThan(0);
    expect(estimate.assumptions.join(' ')).toMatch(/approx|estimate/i);
  });

  it('handles zero-emission active modes and EV grid assumptions', () => {
    const cycling = calculateModeShiftEstimate('two_wheeler', 'cycling', 4);
    expect(cycling.estimatedCo2eSuggestedKg).toBe(0);
    expect(cycling.estimatedCo2eSavedKg).toBeCloseTo(0.24, 2);

    const ev = calculateModeShiftEstimate('diesel_car', 'ev', 10);
    expect(ev.estimatedCo2eSavedKg).toBeCloseTo(1.21, 2);
    expect(ev.assumptions.join(' ')).toMatch(/grid/i);
  });

  it('estimates avoided idling fuel and CO2e and rejects invalid distances', () => {
    const idle = calculateIdlingEstimate(10);
    expect(idle.estimatedFuelSavedLiters).toBeGreaterThan(0);
    expect(idle.estimatedCo2eSavedKg).toBeGreaterThan(0);
    expect(idle.note).toMatch(/estimate|approx/i);

    expect(() =>
      calculateModeShiftEstimate('petrol_car', 'public_transport', 0),
    ).toThrow();
    expect(() =>
      calculateModeShiftEstimate('petrol_car', 'public_transport', -3),
    ).toThrow();
  });
});
