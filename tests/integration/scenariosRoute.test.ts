import { describe, expect, it } from 'vitest';
import { createApp } from '../../server/index.js';
import { invokeApp } from '../helpers/invokeApp.js';

describe('/api/scenarios simulate, save, list, delete & isolation', () => {
  const app = createApp({
    verifyToken: async (token) => {
      if (token === 'token_alice')
        return { uid: 'uid_alice', email: 'alice@example.com' };
      if (token === 'token_bob') return { uid: 'uid_bob', email: 'bob@example.com' };
      throw new Error('bad token');
    },
  });

  const validInput = {
    type: 'outdoor_timing',
    outdoorDurationMinutes: 60,
    baselineAqi: 250,
    alternativeAqi: 100,
    baselineTransport: 'petrol_car',
    alternativeTransport: 'public_transport',
    commuteDistanceKm: 8,
    windowsClosedDuringPeak: true,
    reduceIndoorSmokeSources: true,
  };

  it('simulates, saves, isolates by user, and deletes scenarios cleanly', async () => {
    const sim = await invokeApp(app, 'POST', '/api/scenarios/simulate', {
      body: validInput,
    });
    expect(sim.status).toBe(200);

    const saveRes = await invokeApp(app, 'POST', '/api/scenarios', {
      headers: { authorization: 'Bearer token_alice' },
      body: { name: 'Afternoon Walk Shift', input: validInput },
    });
    expect(saveRes.status).toBe(201);
    const saved = saveRes.body.scenario as { id: string; ownerUid: string };
    expect(saved.ownerUid).toBe('uid_alice');

    // Bob cannot see or delete Alice's saved scenario
    const bobList = await invokeApp(app, 'GET', '/api/scenarios', {
      headers: { authorization: 'Bearer token_bob' },
    });
    expect(bobList.status).toBe(200);
    expect((bobList.body.scenarios as unknown[]).length).toBe(0);

    const bobDel = await invokeApp(app, 'DELETE', `/api/scenarios/${saved.id}`, {
      headers: { authorization: 'Bearer token_bob' },
    });
    expect(bobDel.status).toBe(404);

    const aliceDel = await invokeApp(app, 'DELETE', `/api/scenarios/${saved.id}`, {
      headers: { authorization: 'Bearer token_alice' },
    });
    expect(aliceDel.status).toBe(200);
  });
});
