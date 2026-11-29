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
        action:
          'Wait until the afternoon cleaner window before outdoor exertion.',
        reason:
          'Current PM2.5 is 115 µg/m³ (7.7× WHO 24h guideline) with Poor AQI 285.',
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
        evidenceLinks: [
          'https://www.who.int/publications/i/item/9789240034228',
        ],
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

test.describe('AarogyaAir core user journeys', () => {
  test('1-3: location setup, asthma-sensitive child profile, and Daily Protection Plan', async ({
    page,
  }) => {
    await installStandardApiMocks(page);

    // Scenario 1: User selects a location and sees air-quality status
    await page.goto('/onboarding');
    await expect(
      page.getByRole('heading', { name: /Set up your household location/i }),
    ).toBeVisible();

    await page.getByRole('button', { name: /Dwarka, New Delhi/i }).click();
    await expect(page).toHaveURL(/\/$/);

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
    await expect(page.getByText(/Household profile saved/i)).toBeVisible();

    // Scenario 3: User generates and inspects the Daily Protection Plan
    await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: /Daily Plan/i }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText(/What should I do now\?/i)).toBeVisible();
    await expect(
      page.getByText(/Delay strenuous outdoor play for sensitive children/i).first(),
    ).toBeVisible();

    await page
      .getByRole('button', { name: /Why this recommendation\?/i })
      .first()
      .click();
    await expect(
      page.getByText(/7\.7× WHO 24h guideline/i),
    ).toBeVisible();
    await expect(page.getByText(/Medical Disclaimer:/i)).toBeVisible();
  });

  test('4: Indoor Air Coach calculates EPA two-thirds CADR and shows low-cost fallback', async ({
    page,
  }) => {
    await installStandardApiMocks(page);

    await page.goto('/onboarding');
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
    await page
      .getByRole('switch', { name: /I have a HEPA air purifier/i })
      .click();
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

    await page.goto('/onboarding');
    await page.getByRole('button', { name: /Dwarka, New Delhi/i }).click();

    // Scenario 5: Low-emission alternatives with CO2e impact & Poor-AQI safety gate
    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('link', { name: /Low Emission/i })
      .click();
    await expect(page).toHaveURL(/\/emissions$/);
    await expect(
      page.getByText(/Walking and cycling suppressed/i),
    ).toBeVisible();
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
    await page
      .getByLabel(/Optional custom note/i)
      .fill('Morning sports moved indoors');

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
          error: 'Air quality service temporarily unavailable.',
          code: 'UPSTREAM_ERROR',
        }),
      });
    });

    await page.goto('/onboarding');
    await page.getByRole('button', { name: /Try Delhi family demo/i }).click();
    await expect(page).toHaveURL(/\/$/);

    // Expect calm error fallback instead of raw error payload
    await expect(
      page.getByText(/Unable to fetch live air quality/i),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: /Retry live refresh/i }),
    ).toBeVisible();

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
});
