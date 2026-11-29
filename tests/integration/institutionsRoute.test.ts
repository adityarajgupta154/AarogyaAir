import { describe, expect, it } from 'vitest';
import { createApp } from '../../server/index.js';
import { invokeApp } from '../helpers/invokeApp.js';

describe('/api/institutions creation, RBAC isolation, and parent advisories', () => {
  const app = createApp({
    verifyToken: async (token) => {
      if (token === 'token_owner')
        return { uid: 'uid_owner', email: 'principal@school.edu' };
      if (token === 'token_teacher')
        return { uid: 'uid_teacher', email: 'teacher@school.edu' };
      if (token === 'token_member')
        return { uid: 'uid_member', email: 'parent@school.edu' };
      if (token === 'token_outsider')
        return { uid: 'uid_outsider', email: 'other@school.edu' };
      throw new Error('invalid token');
    },
    airQualityFetcher: async () => ({
      current: {
        timestamp: '2026-11-29T07:30:00Z',
        pm25: 118,
        pm10: 210,
        aqi: 290,
        aqiCategory: 'poor',
        dominantPollutant: 'pm25',
        source: 'open-meteo',
      },
      forecast: [],
    }),
  });

  it('enforces institution-level data isolation, RBAC role rules, and zero household leakage', async () => {
    const createRes = await invokeApp(app, 'POST', '/api/institutions', {
      headers: { authorization: 'Bearer token_owner' },
      body: {
        name: 'Pragati Public School',
        locationLabel: 'Dwarka Sector 12',
        latitude: 28.59,
        longitude: 77.04,
        type: 'secondary_school',
        operatingHours: '07:30 – 14:00',
        contactInfo: 'office@school.edu',
      },
    });
    expect(createRes.status).toBe(201);
    const inst = createRes.body.institution as { id: string };

    // Outsider cannot view institution dashboard -> 403
    const outsiderGet = await invokeApp(app, 'GET', `/api/institutions/${inst.id}`, {
      headers: { authorization: 'Bearer token_outsider' },
    });
    expect(outsiderGet.status).toBe(403);

    // Owner assigns coordinator and ordinary member
    const addCoord = await invokeApp(
      app,
      'POST',
      `/api/institutions/${inst.id}/members`,
      {
        headers: { authorization: 'Bearer token_owner' },
        body: {
          memberUid: 'uid_teacher',
          displayLabel: 'Sports Coordinator',
          role: 'coordinator',
        },
      },
    );
    expect(addCoord.status).toBe(201);

    const addMem = await invokeApp(app, 'POST', `/api/institutions/${inst.id}/members`, {
      headers: { authorization: 'Bearer token_owner' },
      body: {
        memberUid: 'uid_member',
        displayLabel: 'Parent Rep',
        role: 'member',
      },
    });
    expect(addMem.status).toBe(201);

    // Ordinary member CANNOT publish advisories or assign admin roles -> 403
    const memPromote = await invokeApp(
      app,
      'POST',
      `/api/institutions/${inst.id}/members`,
      {
        headers: { authorization: 'Bearer token_member' },
        body: { memberUid: 'uid_member', displayLabel: 'Self', role: 'admin' },
      },
    );
    expect(memPromote.status).toBe(403);

    const memAdv = await invokeApp(
      app,
      'POST',
      `/api/institutions/${inst.id}/advisories`,
      { headers: { authorization: 'Bearer token_member' }, body: {} },
    );
    expect(memAdv.status).toBe(403);

    const coordHiAdv = await invokeApp(
      app,
      'POST',
      `/api/institutions/${inst.id}/advisories`,
      {
        headers: { authorization: 'Bearer token_teacher' },
        body: { customNote: 'सुबह की प्रार्थना कक्ष में।', lang: 'hi' },
      },
    );
    expect(coordHiAdv.status).toBe(201);

    // Coordinator CAN issue privacy-safe parent advisory
    const coordAdv = await invokeApp(
      app,
      'POST',
      `/api/institutions/${inst.id}/advisories`,
      {
        headers: { authorization: 'Bearer token_teacher' },
        body: { customNote: 'Indoor sports today' },
      },
    );
    expect(coordAdv.status).toBe(201);
    const advText = (coordAdv.body.advisory as { advisoryText: string }).advisoryText;
    expect(advText).toContain('Pragati Public School');
    expect(advText).toContain('Indoor sports today');
    expect(advText).not.toContain('prof_');
  });
});
