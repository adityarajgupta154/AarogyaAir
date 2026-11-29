import { describe, expect, it } from 'vitest';
import {
  calculateIndoorAirAdvice,
  findVentilationWindow,
} from '../../server/services/purifierSizing.js';
import type { HourlyAirQuality } from '../../src/types/airQuality.js';

const FORECAST_WITH_CLEAN_WINDOW: HourlyAirQuality[] = [
  {
    time: '2026-11-29T07:00:00+05:30',
    pm25: 150,
    pm10: 250,
    aqi: 320,
    aqiCategory: 'very_poor',
  },
  {
    time: '2026-11-29T12:00:00+05:30',
    pm25: 45,
    pm10: 75,
    aqi: 75,
    aqiCategory: 'satisfactory',
  },
  {
    time: '2026-11-29T13:00:00+05:30',
    pm25: 48,
    pm10: 80,
    aqi: 80,
    aqiCategory: 'satisfactory',
  },
  {
    time: '2026-11-29T18:00:00+05:30',
    pm25: 160,
    pm10: 270,
    aqi: 330,
    aqiCategory: 'very_poor',
  },
];

describe('purifierSizing', () => {
  it('calculates EPA two-thirds CADR in square feet and square metres', () => {
    const sqFtAdvice = calculateIndoorAirAdvice({
      roomLength: 12,
      roomWidth: 10,
      unit: 'feet',
      hasPurifier: false,
    });
    expect(sqFtAdvice.roomAreaSqFt).toBe(120);
    expect(sqFtAdvice.recommendedCADR).toBe(80);
    expect(sqFtAdvice.purifierStatus).toBe('no_purifier');
    expect(sqFtAdvice.lowCostAlternatives.length).toBeGreaterThan(0);

    const sqMAdvice = calculateIndoorAirAdvice({
      roomLength: 4,
      roomWidth: 3.5,
      unit: 'metres',
      hasPurifier: true,
      purifierCADR: 100,
    });
    // 4 * 3.5 = 14 m² * 10.764 = 150.7 sq ft -> min CADR = 100
    expect(sqMAdvice.roomAreaSqFt).toBeCloseTo(150.7, 1);
    expect(sqMAdvice.recommendedCADR).toBe(100);
    expect(sqMAdvice.purifierStatus).toBe('adequate');
  });

  it('classifies underpowered, adequate, and well_sized outcomes and supports room-size rating', () => {
    const underpowered = calculateIndoorAirAdvice({
      roomLength: 12,
      roomWidth: 10,
      unit: 'feet',
      hasPurifier: true,
      purifierCADR: 60,
    });
    expect(underpowered.purifierStatus).toBe('underpowered');

    const adequate = calculateIndoorAirAdvice({
      roomLength: 12,
      roomWidth: 10,
      unit: 'feet',
      hasPurifier: true,
      purifierCADR: 80,
    });
    expect(adequate.purifierStatus).toBe('adequate');

    const wellSized = calculateIndoorAirAdvice({
      roomLength: 12,
      roomWidth: 10,
      unit: 'feet',
      hasPurifier: true,
      purifierCADR: 120,
    });
    expect(wellSized.purifierStatus).toBe('well_sized');

    // Purifier rated for 180 sq ft => ~120 CADR => well_sized for 120 sq ft room
    const byRoomRating = calculateIndoorAirAdvice({
      roomLength: 12,
      roomWidth: 10,
      unit: 'feet',
      hasPurifier: true,
      purifierRoomRatingSqFt: 180,
    });
    expect(byRoomRating.userCADR).toBe(120);
    expect(byRoomRating.purifierStatus).toBe('well_sized');
  });

  it('throws on invalid zero/negative dimensions and picks ventilation windows safely', () => {
    expect(() =>
      calculateIndoorAirAdvice({
        roomLength: 0,
        roomWidth: 10,
        unit: 'feet',
        hasPurifier: false,
      }),
    ).toThrow();

    const win = findVentilationWindow(
      FORECAST_WITH_CLEAN_WINDOW,
      '2026-11-29T06:30:00+05:30',
    );
    expect(win).toEqual({
      start: '2026-11-29T12:00:00+05:30',
      end: '2026-11-29T13:00:00+05:30',
      expectedAqi: 78,
    });

    const noWin = findVentilationWindow(
      FORECAST_WITH_CLEAN_WINDOW.filter((h) => h.aqi > 200),
      '2026-11-29T06:30:00+05:30',
    );
    expect(noWin).toBeUndefined();
  });

  it('includes ozone warnings, limitation statements, and Hindi localization', () => {
    const adviceHi = calculateIndoorAirAdvice({
      roomLength: 12,
      roomWidth: 10,
      unit: 'feet',
      hasPurifier: false,
      lang: 'hi',
    });

    expect(adviceHi.indoorSourceWarnings.join(' ')).toContain('ओज़ोन');
    expect(adviceHi.limitations.join(' ')).toContain('पूरी तरह समाप्त नहीं');
    expect(adviceHi.disclaimer).toContain('चिकित्सा सलाह नहीं');
  });
});
