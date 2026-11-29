import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function installAxeApiMocks(page: Page): Promise<void> {
  await page.route('**/api/air-quality*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        current: {
          timestamp: '2026-11-29T06:30:00+05:30',
          pm25: 182,
          pm10: 298,
          no2: 48,
          o3: 30,
          co: 1300,
          dust: 32,
          aqi: 348,
          aqiCategory: 'very_poor',
          dominantPollutant: 'pm25',
          grapStage: 'stage_2',
          usAqi: 232,
          europeanAqi: 102,
          source: 'open-meteo',
        },
        forecast: [
          {
            time: '2026-11-29T07:00:00+05:30',
            pm25: 185,
            pm10: 300,
            aqi: 350,
            aqiCategory: 'very_poor',
          },
          {
            time: '2026-11-29T14:00:00+05:30',
            pm25: 45,
            pm10: 88,
            aqi: 90,
            aqiCategory: 'satisfactory',
          },
        ],
        cachedAt: '2026-11-29T06:30:00.000Z',
        expiresAt: '2026-11-29T06:45:00.000Z',
        isStale: false,
      }),
    });
  });

  await page.route('**/api/plan', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        plan: {
          id: 'plan_axe_1',
          generatedAt: '2026-11-29T06:30:00Z',
          locationLabel: 'Dwarka, New Delhi',
          aqiCategory: 'very_poor',
          currentAqi: 348,
          recommendations: [
            {
              id: 'rec-axe-1',
              actionId: 'delay_outdoor_activity',
              timeWindow: '6:30 AM – 12:00 PM',
              title: 'Postpone strenuous outdoor activity',
              action: 'Wait until the afternoon window before outdoor exertion.',
              reason: 'PM2.5 is 182 µg/m³.',
              impact: 'Reduces peak particulate exposure.',
              confidence: 'high',
              category: 'outdoor_activity',
              evidenceLinks: ['https://cpcb.nic.in/AQI_Bulletin.html'],
              dataTrigger: 'CPCB AQI 348',
              limitations: 'General guidance only.',
            },
          ],
          medicalDisclaimer: 'General guidance only — not medical advice.',
          source: 'deterministic',
        },
      }),
    });
  });
}

async function assertNoSeriousViolations(page: Page, label: string): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const critical = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );
  expect(
    critical,
    `Expected zero serious/critical axe violations on ${label}, got: ${JSON.stringify(critical.map((c) => c.id))}`,
  ).toEqual([]);
}

test.describe('WCAG 2.2 AA & Keyboard Accessibility Audits', () => {
  test('Public and application routes pass axe-core serious/critical checks and keyboard focus flow', async ({
    page,
  }) => {
    await installAxeApiMocks(page);

    for (const publicRoute of ['/', '/login', '/signup']) {
      await page.goto(publicRoute);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      await assertNoSeriousViolations(page, publicRoute);
    }

    // Verify route heading receives focus and skip-link becomes visible when focused
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeFocused();
    const skipLink = page.getByRole('link', { name: /Skip to main content/i });
    await skipLink.focus();
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeVisible();

    // Enter demo workspace and verify protected routes
    await page.goto('/login');
    await page.getByRole('button', { name: /Continue to Demo Workspace/i }).click();
    await expect(page).toHaveURL(/\/app/);
    await page.goto('/app/onboarding');
    await page.getByRole('button', { name: /Try Delhi family demo/i }).click();
    await expect(page).toHaveURL(/\/app$/);

    const appRoutes = [
      '/app',
      '/app/exposure',
      '/app/routes',
      '/app/alerts',
      '/app/simulator',
      '/app/voice',
      '/app/school',
      '/app/profile',
      '/app/indoor',
      '/app/emissions',
      '/app/community',
      '/app/settings',
    ];

    for (const routePath of appRoutes) {
      await page.goto(routePath);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      await assertNoSeriousViolations(page, routePath);
    }
  });
});
