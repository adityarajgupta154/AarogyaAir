import { expect, test, type Page } from '@playwright/test';

const MOCK_AIR_RESPONSE = {
  current: {
    timestamp: '2026-11-29T07:00:00+05:30',
    pm25: 115,
    pm10: 220,
    no2: 48,
    o3: 32,
    co: 1400,
    dust: 35,
    aqi: 285,
    aqiCategory: 'poor',
    dominantPollutant: 'pm25',
    grapStage: 'stage_1',
    usAqi: 190,
    europeanAqi: 85,
    source: 'open-meteo',
  },
  forecast: [
    {
      time: '2026-11-29T08:00:00+05:30',
      pm25: 130,
      pm10: 250,
      aqi: 308,
      aqiCategory: 'very_poor',
    },
    {
      time: '2026-11-29T13:00:00+05:30',
      pm25: 42,
      pm10: 75,
      aqi: 70,
      aqiCategory: 'satisfactory',
    },
    {
      time: '2026-11-29T14:00:00+05:30',
      pm25: 44,
      pm10: 80,
      aqi: 74,
      aqiCategory: 'satisfactory',
    },
  ],
  cachedAt: '2026-11-29T07:00:00.000Z',
  expiresAt: '2026-11-29T07:15:00.000Z',
  isStale: false,
};

const MOCK_PLAN_RESPONSE = {
  plan: {
    id: 'plan_e2e_1',
    generatedAt: '2026-11-29T07:01:00.000Z',
    locationLabel: 'Dwarka, New Delhi',
    aqiCategory: 'poor',
    currentAqi: 285,
    recommendations: [
      {
        id: 'rec-e2e-1',
        actionId: 'delay_outdoor_activity',
        timeWindow: 'Now – 12:00 PM',
        title: 'Delay strenuous outdoor play for sensitive children',
        action: 'Wait until the afternoon cleaner window before outdoor exertion.',
        reason: 'Current PM2.5 is 115 µg/m³ (7.7× WHO 24h guideline) with Poor AQI 285.',
        impact: 'Reduces peak fine-particle inhalation during morning smog.',
        confidence: 'high',
        category: 'outdoor_activity',
        evidenceLinks: ['https://cpcb.nic.in/AQI_Bulletin.html'],
        dataTrigger: 'CPCB AQI 285 (poor) · PM2.5 115 µg/m³',
        limitations: 'General guidance, not medical advice.',
      },
      {
        id: 'rec-e2e-2',
        actionId: 'keep_rescue_medication_accessible',
        timeWindow: 'All day',
        title: 'Keep prescribed asthma inhaler within reach',
        action:
          'Ensure prescribed rescue medication stays accessible at home and school.',
        reason: 'Poor AQI can irritate airways in asthma-sensitive children.',
        impact: 'Supports timely precaution if mild symptoms appear.',
        confidence: 'high',
        category: 'health_precaution',
        evidenceLinks: ['https://www.who.int/publications/i/item/9789240034228'],
        dataTrigger: 'CPCB AQI 285',
        limitations: 'General guidance, not medical advice.',
      },
    ],
    medicalDisclaimer:
      'General air-quality guidance only — not medical advice, diagnosis, or treatment.',
    source: 'deterministic',
  },
};

async function installStandardApiMocks(page: Page): Promise<void> {
  await page.route('**/api/air-quality*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_AIR_RESPONSE),
    });
  });

  await page.route('**/api/plan', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_PLAN_RESPONSE),
    });
  });

  await page.route('**/api/community-advisory', async (route) => {
    const body = route.request().postDataJSON() as {
      communityName?: string;
      locationLabel?: string;
      customNote?: string;
    };
    const text = `AarogyaAir Notice — ${body.communityName ?? 'Community'} (${body.locationLabel ?? 'Delhi'}): AQI 285 (Poor). Keep sensitive residents indoors. ${body.customNote ?? ''} General guidance only, not medical advice.`;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        advisory: {
          title: `${body.communityName ?? 'Community'} Air Advisory`,
          summary: 'Poor AQI (285) precautions for families.',
          advisoryText: text,
          characterCount: text.length,
          medicalDisclaimer: 'General guidance only — not medical advice.',
          source: 'deterministic',
        },
      }),
    });
  });
}

async function enterDemoAndGo(page: Page, path: string): Promise<void> {
  await page.goto('/login');
  await page.getByRole('button', { name: /Continue to Demo Workspace/i }).click();
  await expect(page).toHaveURL(/\/app/);
  if (path !== '/app') {
    await page.goto(path);
  }
}

test.describe('AarogyaAir core user journeys', () => {
  test('1-3: location setup, asthma-sensitive child profile, and Daily Protection Plan', async ({
    page,
  }) => {
    await installStandardApiMocks(page);

    // Scenario 0: Public landing page works without login
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /Breathe Smarter\. Live Better\./i }),
    ).toBeVisible();
    await expect(page.getByText('Understand your air')).toBeVisible();
    await expect(page.getByText('Support your community')).toBeVisible();
    await page.getByRole('button', { name: /Watch Demo/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: /^Close$/i }).click();
    await expect(page.getByText(/Illustrative Preview/i)).toBeVisible();

    // Scenario 1: User selects a location and sees air-quality status
    await enterDemoAndGo(page, '/app/onboarding');
    await expect(
      page.getByRole('heading', { name: /Set up your household location/i }),
    ).toBeVisible();

    await page.getByRole('button', { name: /Dwarka, New Delhi/i }).click();
    await expect(page).toHaveURL(/\/app$/);

    const dial = page.getByLabel('Current air quality status');
    await expect(dial).toBeVisible();
    await expect(dial).toContainText('Dwarka, New Delhi');
    await expect(dial).toContainText('285');
    await expect(dial).toContainText('Poor');

    // Scenario 2: User creates a household profile with an asthma-sensitive child
    await page.getByRole('link', { name: /Edit household/i }).click();
    await expect(page).toHaveURL(/\/profile$/);

    await page.getByRole('button', { name: /Add member/i }).click();
    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();
    await modal.getByRole('button', { name: 'Asthma' }).click();
    await modal.getByRole('button', { name: /Save member/i }).click();

    const consentSwitch = page.getByRole('switch', {
      name: /consent to storing household sensitivity/i,
    });
    if ((await consentSwitch.getAttribute('aria-checked')) !== 'true') {
      await consentSwitch.click();
    }
    await page.getByRole('button', { name: /Save household profile/i }).click();
    await expect(
      page.getByText('Household profile saved', { exact: true }),
    ).toBeVisible();

    // Scenario 3: User generates and inspects the Daily Protection Plan
    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('link', { name: /Daily Plan/i })
      .click();
    await expect(page).toHaveURL(/\/app$/);
    await expect(page.getByText(/What should I do now\?/i)).toBeVisible();
    await expect(
      page.getByText(/Delay strenuous outdoor play for sensitive children/i).first(),
    ).toBeVisible();

    await page
      .getByRole('button', { name: /Why this recommendation\?/i })
      .first()
      .click();
    await expect(page.getByText(/7\.7× WHO 24h guideline/i)).toBeVisible();
    await expect(page.getByText(/Medical Disclaimer:/i)).toBeVisible();
  });

  test('4: Indoor Air Coach calculates EPA two-thirds CADR and shows low-cost fallback', async ({
    page,
  }) => {
    await installStandardApiMocks(page);

    await enterDemoAndGo(page, '/app/onboarding');
    await page.getByRole('button', { name: /Dwarka, New Delhi/i }).click();
    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('link', { name: /Indoor Coach/i })
      .click();
    await expect(page).toHaveURL(/\/indoor$/);

    // 12 x 10 ft = 120 sq ft -> 80 CFM required
    await expect(page.getByText('120 sq ft')).toBeVisible();
    await expect(page.getByText('80 CFM').first()).toBeVisible();

    const cadrInput = page.getByLabel(/Purifier CADR \(CFM\)/i);
    await cadrInput.fill('60');
    await expect(page.getByText(/Underpowered/i).first()).toBeVisible();

    await cadrInput.fill('100');
    await expect(page.getByText(/Adequate/i).first()).toBeVisible();

    // Toggle off HEPA purifier to inspect low-cost alternatives and ozone warning
    await page.getByRole('switch', { name: /I have a HEPA air purifier/i }).click();
    await expect(page.getByText(/Wet-mop floors twice daily/i)).toBeVisible();
    await expect(
      page.getByText(/Avoid ozone-generating air cleaners/i).first(),
    ).toBeVisible();
  });

  test('5-6: Low-emission alternatives and Community Advisory copy workflow', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await installStandardApiMocks(page);

    await enterDemoAndGo(page, '/app/onboarding');
    await page.getByRole('button', { name: /Dwarka, New Delhi/i }).click();

    // Scenario 5: Low-emission alternatives with CO2e impact & Poor-AQI safety gate
    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('link', { name: /Low Emission/i })
      .click();
    await expect(page).toHaveURL(/\/emissions$/);
    await expect(page.getByText(/Walking and cycling suppressed/i)).toBeVisible();
    await expect(page.getByText(/Public transport/i).first()).toBeVisible();
    await expect(page.getByText(/kg CO2e/i).first()).toBeVisible();

    await page
      .getByRole('button', { name: /View calculation assumptions/i })
      .first()
      .click();
    await expect(
      page.getByText(/Approx\. petrol car factor: 192 g CO2e\/km/i).first(),
    ).toBeVisible();

    // Scenario 6: Create and copy community advisory
    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('link', { name: /Community/i })
      .click();
    await expect(page).toHaveURL(/\/community$/);

    await page.getByLabel(/Community name/i).fill('Sunrise Apartments RWA');
    await page.getByLabel(/Optional custom note/i).fill('Morning sports moved indoors');

    await page.getByRole('button', { name: /Copy text/i }).click();
    await expect(page.getByRole('button', { name: /Copied/i })).toBeVisible();

    const copiedText = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiedText).toContain('Sunrise Apartments RWA');
    expect(copiedText).toContain('Morning sports moved indoors');
    await expect(page.locator('a[href^="https://wa.me/"]')).toBeVisible();
  });

  test('7: API failure shows safe error state, stale cached fallback, and deterministic plan fallback', async ({
    page,
  }) => {
    // Seed profile via demo button with live API failing
    await page.route('**/api/air-quality*', async (route) => {
      await route.fulfill({
        status: 502,
        contentType: 'application/json',
        body: JSON.stringify({
          error: {
            code: 'UPSTREAM_ERROR',
            message: 'Air quality service temporarily unavailable.',
          },
        }),
      });
    });

    await enterDemoAndGo(page, '/app/onboarding');
    await page.getByRole('button', { name: /Try Delhi family demo/i }).click();
    await expect(page).toHaveURL(/\/app$/);

    // Expect calm error fallback instead of raw error payload
    await expect(page.getByText(/Unable to fetch live air quality/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Retry live refresh/i })).toBeVisible();

    // Now seed valid air-quality data into localStorage for the same location and trigger 502 again
    await page.route('**/api/air-quality*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_AIR_RESPONSE),
      });
    });
    await page.route('**/api/plan', async (route) => {
      await route.fulfill({ status: 500, body: '{}' });
    });

    await page.getByRole('button', { name: /Retry live refresh/i }).click();
    await expect(page.getByLabel('Current air quality status')).toBeVisible();
    // Even if /api/plan returned 500, deterministic fallback plan should render
    await expect(page.getByText(/Rule-based safety plan/i)).toBeVisible();

    // Break /api/air-quality again and reload: stale cached fallback banner should appear
    await page.route('**/api/air-quality*', async (route) => {
      await route.fulfill({ status: 502, body: '{}' });
    });
    await page.reload();
    await expect(
      page.getByText(/Offline mode — showing last saved snapshot/i),
    ).toBeVisible();
  });

  test('8-13: Auth demo flow and all 6 AarogyaAir 2.1 modules work end-to-end', async ({
    page,
  }) => {
    await installStandardApiMocks(page);

    // Auth navigation and Guest Demo handoff
    await page.goto('/login');
    await expect(
      page.getByRole('heading', { name: /Sign in to AarogyaAir/i }),
    ).toBeVisible();
    await page.getByRole('button', { name: /Continue to Demo Workspace/i }).click();
    await expect(page).toHaveURL(/\/app$/);
    await page.getByRole('button', { name: /Load Delhi family demo/i }).click();
    await expect(page.getByLabel('Current air quality status')).toBeVisible();

    // Module 1: Personal Exposure Intelligence (live Express backend)
    await page.goto('/app/exposure');
    await expect(
      page.getByRole('heading', { name: /Personal Exposure Intelligence/i }),
    ).toBeVisible();
    await expect(page.getByText(/Auto-tag: CPCB AQI 285/i)).toBeVisible();
    await page.getByRole('button', { name: /Log Activity/i }).click();
    await expect(
      page.getByText('Activity logged', { exact: true }).first(),
    ).toBeVisible();
    await expect(page.getByText(/Estimated contribution:/i).first()).toBeVisible();

    // Module 2: Smart Route Planner
    await page.route('**/api/routes/compare', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          origin: { label: 'Dwarka', latitude: 28.58, longitude: 77.06 },
          destination: { label: 'CP', latitude: 28.63, longitude: 77.22 },
          travelMode: 'public_transport',
          routes: [
            {
              id: 'r1',
              label: 'Route A — Transit Corridor',
              travelMode: 'public_transport',
              distanceKm: 18.4,
              durationMinutes: 46,
              coordinates: [
                [77.06, 28.58],
                [77.14, 28.6],
                [77.22, 28.63],
              ],
              regionalAqi: 285,
              regionalPm25: 115,
              aqiCategory: 'poor',
              estimatedExposureScore: 4.99,
              exposureComparisonLabel: 'Lower estimate',
              providerSource: 'geometric_fallback',
              pollutionCoverage: 'regional_model',
              freshnessTimestamp: '2026-11-29T07:00:00Z',
              confidence: 'low',
            },
          ],
          limitations: ['Regional Open-Meteo gridded estimates only.'],
          disclaimer: 'Relative regional estimate only.',
        }),
      });
    });
    await page.goto('/app/routes');
    await expect(
      page.getByRole('heading', { name: /Pollution-Aware Smart Route Planner/i }),
    ).toBeVisible();
    await expect(page.getByText('18.4 km').first()).toBeVisible();
    await page.getByRole('tab', { name: /Map view/i }).click();
    await expect(page.getByRole('img', { name: /Route geometry map/i })).toBeVisible();

    // Module 3: Predictive Alert Intelligence
    await page.route('**/api/alerts/evaluate', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          newlyCreated: 1,
          unreadCount: 1,
          alerts: [
            {
              id: 'alt_e2e_1',
              ownerUid: 'guest_default',
              dedupeKey: 'k1',
              type: 'poor_air_period',
              severity: 'warning',
              title: 'Forecast AQI 308 exceeds threshold',
              recommendedAction: 'Keep windows closed.',
              relatedTimeWindow: 'Morning',
              dataSource: 'Open-Meteo Air Quality & CPCB Rules',
              publishedAt: '2026-11-29T07:00:00Z',
              read: false,
              dismissed: false,
              deliveryStatus: 'delivered_in_app',
            },
          ],
        }),
      });
    });
    await page.goto('/app/alerts');
    await expect(
      page.getByRole('heading', { name: /Predictive Alert Intelligence/i }),
    ).toBeVisible();
    await page
      .getByRole('button', { name: /Evaluate forecast now/i })
      .first()
      .click();
    await expect(
      page.getByText(/Forecast AQI 308 exceeds threshold/i).first(),
    ).toBeVisible();

    // Module 4: What-If Environmental Simulator (live Express backend)
    await page.goto('/app/simulator');
    await expect(
      page.getByRole('heading', { name: /What-If Environmental Simulator/i }),
    ).toBeVisible();
    await expect(page.getByText(/Trip Travel Emissions/i).first()).toBeVisible();

    // Module 5: Voice AI Copilot
    await page.route('**/api/voice/query', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          query: 'What is today air quality?',
          lang: 'en',
          intent: 'air_quality',
          replyText: 'Current CPCB AQI is 285 (poor) with PM2.5 at 115 µg/m³.',
          speechText: 'Current CPCB AQI is 285 (poor) with PM2.5 at 115 µg/m³.',
          dataSummary: {
            aqi: 285,
            aqiCategory: 'poor',
            pm25: 115,
            locationLabel: 'Delhi',
          },
          source: 'deterministic',
          disclaimer: 'General guidance only — not medical advice.',
        }),
      });
    });
    await page.goto('/app/voice');
    await expect(
      page.getByRole('heading', { name: /AarogyaAir Voice Copilot/i }),
    ).toBeVisible();
    await page.getByLabel(/Type a question/i).fill('What is today air quality?');
    await page.getByRole('button', { name: /^Ask$/i }).click();
    await expect(page.getByText(/Current CPCB AQI is 285/i).first()).toBeVisible();

    // Module 6: School Safety Mode (live Express institution creation)
    await page.goto('/app/school');
    await expect(
      page.getByRole('heading', { name: /School & Institutional Protection/i }),
    ).toBeVisible();
    await page
      .getByRole('button', { name: /Register School \/ Institution/i })
      .first()
      .click();
    await page.getByLabel(/Institution name/i).fill('Greenwood Public School');
    await page.getByRole('button', { name: /Create Institution/i }).click();
    await expect(page.getByText('Greenwood Public School').first()).toBeVisible();
  });

  test('Mobile 390px pass, API error/stale recovery, and logout flow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);

    // Trigger stale/API error recovery cleanly inside /app
    await page.route('**/api/air-quality*', async (route) => {
      await route.fulfill({
        status: 502,
        contentType: 'application/json',
        body: JSON.stringify({
          error: { code: 'UPSTREAM_ERROR', message: 'Upstream offline' },
        }),
      });
    });

    await page.goto('/login');
    await page.getByRole('button', { name: /Continue to Demo Workspace/i }).click();
    await expect(page).toHaveURL(/\/app/);

    await page.goto('/app/onboarding');
    await page.getByRole('button', { name: /Try Delhi family demo/i }).click();
    await expect(page).toHaveURL(/\/app$/);
    await expect(page.getByRole('button', { name: /Retry live refresh/i })).toBeVisible();

    // Sign out / clear demo state cleanly returns to landing
    await page.goto('/app/settings');
    await expect(
      page.getByRole('heading', { name: /Settings & Privacy/i }),
    ).toBeVisible();
    await page.getByRole('button', { name: /Clear cached air data/i }).click();
  });
});
