import { describe, expect, it } from 'vitest';
import { simulateScenario } from '../../server/services/scenarioEngine.js';

describe('scenarioEngine deterministic calculations', () => {
  it('computes reproducible deltas across outdoor timing, transport, and indoor CADR', () => {
    const input = {
      type: 'daily_routine' as const,
      outdoorDurationMinutes: 60,
      baselineAqi: 300,
      alternativeAqi: 100,
      baselineTransport: 'petrol_car' as const,
      alternativeTransport: 'public_transport' as const,
      commuteDistanceKm: 10,
      roomAreaSqFt: 150,
      purifierCadrCfm: 100,
      windowsClosedDuringPeak: true,
      reduceIndoorSmokeSources: true,
    };

    const run1 = simulateScenario(input);
    const run2 = simulateScenario(input);
    expect(run1).toEqual(run2);

    const co2Metric = run1.calculatedResults.find((m) => m.unit === 'kg CO2e');
    expect(co2Metric?.baseline).toBe(1.92);
    expect(co2Metric?.alternative).toBe(0.4);
    expect(co2Metric?.deltaPercent).toBe(-79);

    const cadrMetric = run1.calculatedResults.find((m) => m.unit === '% of EPA target');
    expect(cadrMetric?.alternative).toBe(100);

    const expMetric = run1.estimatedResults.find((m) => m.unit === 'index pts');
    expect(expMetric?.baseline).toBe(7.2);
    expect(expMetric?.alternative).toBe(2.4);
  });

  it('skips indoor numerical calculation when purifier/room inputs are missing and flags unsafe cycling at Poor+ AQI', () => {
    const result = simulateScenario({
      type: 'daily_routine',
      outdoorDurationMinutes: 45,
      baselineAqi: 260,
      alternativeAqi: 120,
      baselineTransport: 'petrol_car',
      alternativeTransport: 'cycling',
      commuteDistanceKm: 5,
      windowsClosedDuringPeak: true,
      reduceIndoorSmokeSources: true,
    });

    expect(
      result.calculatedResults.find((m) => m.unit === '% of EPA target'),
    ).toBeUndefined();
    expect(result.unavailableMeasurements.some((u) => u.includes('skipped'))).toBe(true);
    expect(result.safetyNotice).toContain('Poor+');
  });
});
