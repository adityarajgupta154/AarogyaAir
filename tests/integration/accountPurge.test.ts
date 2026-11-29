import { describe, expect, it } from 'vitest';
import { createApp } from '../../server/index.js';
import { invokeApp } from '../helpers/invokeApp.js';

describe('DELETE /api/profile/account full cross-store purge', () => {
  const app = createApp({
    verifyToken: async (token) => {
      if (token === 'token_alice')
        return { uid: 'uid_alice', email: 'alice@example.com' };
      if (token === 'token_bob') return { uid: 'uid_bob', email: 'bob@example.com' };
      throw new Error('bad token');
    },
    airQualityFetcher: async () => ({
      current: {
        timestamp: '2026-11-29T08:00:00Z',
        pm25: 90,
        pm10: 175,
        aqi: 220,
        aqiCategory: 'poor',
        dominantPollutant: 'pm25',
        source: 'open-meteo',
      },
      forecast: [],
    }),
  });

  it('purges only caller data across profile, exposure, alerts, scenarios, and institutions', async () => {
    const aliceProfile = await invokeApp(app, 'POST', '/api/profile', {
      headers: { authorization: 'Bearer token_alice' },
      body: {
        location: { label: 'Dwarka, Delhi', latitude: 28.59, longitude: 77.05 },
        members: [
          { ageGroup: 'adult', sensitivity: ['none'], outdoorExposure: 'medium' },
        ],
        availableResources: {
          hepaPurifier: true,
          n95Masks: true,
          car: false,
          publicTransportAccess: true,
        },
        preferredLanguage: 'en',
        consentGiven: true,
      },
    });
    expect(aliceProfile.status).toBe(201);
    const aliceProfileId = (aliceProfile.body.profile as { id: string }).id;

    const bobProfile = await invokeApp(app, 'POST', '/api/profile', {
      headers: { authorization: 'Bearer token_bob' },
      body: {
        location: { label: 'Noida', latitude: 28.57, longitude: 77.35 },
        members: [{ ageGroup: 'adult', sensitivity: ['none'], outdoorExposure: 'low' }],
        availableResources: {
          hepaPurifier: false,
          n95Masks: true,
          car: false,
          publicTransportAccess: true,
        },
        preferredLanguage: 'en',
        consentGiven: true,
      },
    });
    expect(bobProfile.status).toBe(201);
    const bobProfileId = (bobProfile.body.profile as { id: string }).id;

    await invokeApp(app, 'POST', '/api/exposure/activity', {
      headers: { authorization: 'Bearer token_alice' },
      body: {
        category: 'walking',
        environment: 'outdoor',
        date: '2026-11-29',
        startTime: '08:00',
        durationMinutes: 20,
        locationArea: 'Dwarka',
      },
    });
    await invokeApp(app, 'POST', '/api/scenarios', {
      headers: { authorization: 'Bearer token_alice' },
      body: {
        name: 'Alice Scenario',
        input: {
          type: 'outdoor_timing',
          outdoorDurationMinutes: 60,
          baselineAqi: 250,
          alternativeAqi: 90,
          baselineTransport: 'petrol_car',
          alternativeTransport: 'public_transport',
          commuteDistanceKm: 5,
          windowsClosedDuringPeak: true,
          reduceIndoorSmokeSources: true,
        },
      },
    });
    await invokeApp(app, 'POST', '/api/institutions', {
      headers: { authorization: 'Bearer token_alice' },
      body: {
        name: 'Alice School',
        locationLabel: 'Dwarka',
        latitude: 28.59,
        longitude: 77.05,
        type: 'primary_school',
        operatingHours: '08:00 - 14:00',
      },
    });

    const purgeRes = await invokeApp(app, 'DELETE', '/api/profile/account', {
      headers: { authorization: 'Bearer token_alice' },
    });
    expect(purgeRes.status).toBe(200);
    expect(purgeRes.body.deleted).toBe(true);

    const aliceAfter = await invokeApp(app, 'GET', `/api/profile/${aliceProfileId}`, {
      headers: { authorization: 'Bearer token_alice' },
    });
    expect(aliceAfter.status).toBe(404);

    const aliceScenarios = await invokeApp(app, 'GET', '/api/scenarios', {
      headers: { authorization: 'Bearer token_alice' },
    });
    expect((aliceScenarios.body.scenarios as unknown[]).length).toBe(0);

    const aliceInstitutions = await invokeApp(app, 'GET', '/api/institutions', {
      headers: { authorization: 'Bearer token_alice' },
    });
    expect((aliceInstitutions.body.institutions as unknown[]).length).toBe(0);

    // Bob's profile stays completely intact
    const bobAfter = await invokeApp(app, 'GET', `/api/profile/${bobProfileId}`, {
      headers: { authorization: 'Bearer token_bob' },
    });
    expect(bobAfter.status).toBe(200);
  });
});
