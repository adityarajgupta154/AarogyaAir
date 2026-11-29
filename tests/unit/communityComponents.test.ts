import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { AdvisoryPreview } from '../../src/components/community/AdvisoryPreview.js';
import { CommunityAdvisoryBuilder } from '../../src/components/community/CommunityAdvisoryBuilder.js';
import {
  copyAdvisoryText,
  ShareActions,
} from '../../src/components/community/ShareActions.js';

describe('community UI components & share actions', () => {
  it('copies advisory text via clipboard API cleanly', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const ok = await copyAdvisoryText('Sample RWA Advisory', { writeText });
    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith('Sample RWA Advisory');
  });

  it('renders ShareActions with Copy, safe WhatsApp URL, and Download buttons', () => {
    const html = renderToStaticMarkup(
      React.createElement(ShareActions, {
        communityName: 'Green Valley RWA',
        advisoryText: 'AQI 285 Poor. Stay indoors.',
      }),
    );
    expect(html).toContain('Copy text');
    expect(html).toContain('https://wa.me/?text=');
    expect(html).toContain('Download .txt');
  });

  it('renders AdvisoryPreview and CommunityAdvisoryBuilder with SMS count and visible labels', () => {
    const previewHtml = renderToStaticMarkup(
      React.createElement(AdvisoryPreview, {
        advisory: {
          id: 'adv_1',
          communityName: 'Green Valley RWA',
          generatedAt: '2026-11-29T07:00:00Z',
          audience: 'families',
          locationLabel: 'Sector 50, Noida',
          aqiCategory: 'poor',
          currentAqi: 285,
          advisoryText: 'AQI 285 Poor. Limit outdoor play.',
          characterCount: 34,
          medicalDisclaimer: 'General guidance only — not medical advice.',
          source: 'deterministic',
        },
      }),
    );
    expect(previewHtml).toContain('34 characters');
    expect(previewHtml).toContain('not medical advice');

    const builderHtml = renderToStaticMarkup(
      React.createElement(CommunityAdvisoryBuilder, {
        defaultLocationLabel: 'Sector 50, Noida',
        currentAqi: 285,
        aqiCategory: 'poor',
      }),
    );
    expect(builderHtml).toContain('<label');
    expect(builderHtml).toContain('Community name');
    expect(builderHtml).toContain('Sector 50, Noida');
  });
});
