import { describe, expect, it } from 'vitest';
import {
  categorizeAqi,
  computeCpcbAqi,
  computeSubIndex,
  mapGrapStage,
} from '../../server/services/aqiMapper.js';

describe('aqiMapper', () => {
  it('computes CPCB PM2.5 sub-index at exact and interpolated breakpoints', () => {
    expect(computeSubIndex('pm25', 0)).toBe(0);
    expect(computeSubIndex('pm25', 30)).toBe(50);
    expect(computeSubIndex('pm25', 31)).toBe(51);
    expect(computeSubIndex('pm25', 60)).toBe(100);
    expect(computeSubIndex('pm25', 185)).toBe(350);
    expect(computeSubIndex('pm25', 380)).toBe(500);
  });

  it('extrapolates safely above top breakpoint and guards negative/NaN values', () => {
    expect(computeSubIndex('pm25', 500)).toBeGreaterThan(500);
    expect(computeSubIndex('pm25', -5)).toBe(0);
    expect(computeSubIndex('pm25', Number.NaN)).toBe(0);
  });

  it('maps AQI values to all seven CPCB categories and GRAP stages', () => {
    expect(categorizeAqi(40)).toBe('good');
    expect(categorizeAqi(85)).toBe('satisfactory');
    expect(categorizeAqi(150)).toBe('moderate');
    expect(categorizeAqi(250)).toBe('poor');
    expect(categorizeAqi(350)).toBe('very_poor');
    expect(categorizeAqi(425)).toBe('severe');
    expect(categorizeAqi(480)).toBe('severe_plus');

    expect(mapGrapStage(180)).toBeUndefined();
    expect(mapGrapStage(250)).toBe('stage_1');
    expect(mapGrapStage(350)).toBe('stage_2');
    expect(mapGrapStage(425)).toBe('stage_3');
    expect(mapGrapStage(480)).toBe('stage_4');
  });

  it('uses worst pollutant sub-index, converts CO ug/m3 to mg/m3, and handles missing values', () => {
    const result = computeCpcbAqi({
      pm25: 20,
      pm10: 300,
      coUgM3: 1500, // 1.5 mg/m3 -> Satisfactory
    });
    expect(result.dominantPollutant).toBe('pm10');
    expect(result.aqiCategory).toBe('poor');
    expect(result.grapStage).toBe('stage_1');

    const partial = computeCpcbAqi({ pm25: 45 });
    expect(partial.aqiCategory).toBe('satisfactory');
  });
});
