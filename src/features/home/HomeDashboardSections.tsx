import * as React from 'react';
import { ArrowRight, Bike, Megaphone, Wind } from 'lucide-react';
import { Link } from 'react-router-dom';
import { t } from '@/lib/i18n';
import type { AirQualityResponse, PreferredLanguage } from '@/types';

export function PollutantBreakdownGrid({
  air,
  lang,
}: {
  air: AirQualityResponse;
  lang: PreferredLanguage;
}): React.ReactElement {
  const isHindi = lang === 'hi';
  const cards = [
    {
      key: 'pm25',
      label: 'PM2.5',
      value: air.current.pm25,
      context: isHindi ? 'WHO 24घं सीमा: 15' : 'WHO 24h limit: 15',
    },
    {
      key: 'pm10',
      label: 'PM10',
      value: air.current.pm10,
      context: isHindi ? 'WHO 24घं सीमा: 45' : 'WHO 24h limit: 45',
    },
    {
      key: 'no2',
      label: 'NO₂',
      value: air.current.no2,
      context: isHindi ? 'यातायात/दहन गैस' : 'Traffic & combustion gas',
    },
    {
      key: 'o3',
      label: 'O₃',
      value: air.current.o3,
      context: isHindi ? 'ज़मीनी ओज़ोन' : 'Ground-level ozone',
    },
    {
      key: 'co',
      label: 'CO',
      value: air.current.co,
      context: isHindi ? 'कार्बन मोनोऑक्साइड' : 'Carbon monoxide',
    },
    {
      key: 'dust',
      label: isHindi ? 'धूल (Dust)' : 'Dust',
      value: air.current.dust,
      context: isHindi ? 'खनिज और सड़क धूल' : 'Airborne coarse dust',
    },
  ];

  return (
    <section
      aria-label={isHindi ? 'प्रदूषक विवरण' : 'Current pollutant breakdown'}
      className="space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-text-heading">
          {isHindi ? 'प्रमुख प्रदूषक स्तर' : 'Pollutant Breakdown'}
        </h2>
        <span className="text-xs font-medium text-text-muted">
          {isHindi
            ? `प्रमुख प्रदूषक: ${air.current.dominantPollutant.toUpperCase()}`
            : `Dominant pollutant: ${air.current.dominantPollutant.toUpperCase()}`}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((item) => (
          <div
            key={item.key}
            className="rounded-card border border-border-subtle bg-surface-primary p-3.5 shadow-card"
          >
            <p className="text-xs font-semibold text-text-secondary">{item.label}</p>
            <p className="mt-1 font-heading tabular-nums text-xl font-bold text-text-heading">
              {item.value !== undefined ? Math.round(item.value * 10) / 10 : '—'}
              {item.value !== undefined && (
                <span className="ml-1 text-[11px] font-medium text-text-muted">
                  µg/m³
                </span>
              )}
            </p>
            <p className="mt-1 text-[11px] text-text-muted">{item.context}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ForecastSummaryTable({
  air,
  isHindi,
}: {
  air: AirQualityResponse;
  isHindi: boolean;
}): React.ReactElement | null {
  if (air.forecast.length === 0) return null;
  const rows = air.forecast.slice(0, 6);
  return (
    <details className="rounded-card border border-border-subtle bg-surface-primary px-4 py-3 text-xs text-text-secondary">
      <summary className="cursor-pointer font-semibold text-text-heading">
        {isHindi
          ? 'आगामी घंटों की पूर्वानुमान तालिका (सुलभ डेटा दृश्य)'
          : 'Next 6-hour forecast data table (accessible summary)'}
      </summary>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border-subtle text-text-muted">
              <th className="py-1.5 pr-4">{isHindi ? 'समय' : 'Time'}</th>
              <th className="py-1.5 pr-4">CPCB AQI</th>
              <th className="py-1.5 pr-4">PM2.5 (µg/m³)</th>
              <th className="py-1.5">PM10 (µg/m³)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle/60 tabular-nums">
            {rows.map((h) => (
              <tr key={h.time}>
                <td className="py-1.5 pr-4">{h.time}</td>
                <td className="py-1.5 pr-4 font-semibold text-text-heading">{h.aqi}</td>
                <td className="py-1.5 pr-4">{h.pm25}</td>
                <td className="py-1.5">{h.pm10}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export function HomeCopilotToolsGrid({
  lang,
}: {
  lang: PreferredLanguage;
}): React.ReactElement {
  const isHindi = lang === 'hi';
  const cards = [
    {
      to: '/app/indoor',
      iconBg: 'bg-surface-mint text-teal',
      Icon: Wind,
      title: t('nav.indoor', lang),
      desc: isHindi
        ? 'EPA CADR कैलकुलेटर, क्लीन-रूम सेटअप और वेंटिलेशन समय।'
        : 'EPA two-thirds CADR sizer, clean-air room setup & window timing.',
      cta: isHindi ? 'खोलें' : 'Open coach',
    },
    {
      to: '/app/emissions',
      iconBg: 'bg-surface-sky text-teal',
      Icon: Bike,
      title: t('nav.emissions', lang),
      desc: isHindi
        ? 'AQI-सुरक्षित कम-उत्सर्जन यात्रा और CO2e बचत अनुमान।'
        : 'AQI-safe low-emission travel shifts with transparent CO2e estimates.',
      cta: isHindi ? 'खोलें' : 'Compare modes',
    },
    {
      to: '/app/community',
      iconBg: 'bg-amber-surface text-amber',
      Icon: Megaphone,
      title: t('nav.community', lang),
      desc: isHindi
        ? 'WhatsApp व SMS के लिए गोपनीयता-सुरक्षित सोसायटी सलाह।'
        : 'Privacy-safe WhatsApp & SMS advisories for societies and schools.',
      cta: isHindi ? 'खोलें' : 'Create notice',
    },
  ];

  return (
    <section aria-label="Copilot tools" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {cards.map(({ to, iconBg, Icon, title, desc, cta }) => (
        <Link
          key={to}
          to={to}
          className="group flex flex-col justify-between rounded-card border border-border-subtle bg-surface-primary p-5 shadow-card transition-colors duration-fast ease-calm hover:border-teal hover:bg-surface-mint/40"
        >
          <div className="space-y-2">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-control ${iconBg}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-text-heading">{title}</h3>
            <p className="text-xs leading-relaxed text-text-secondary">{desc}</p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-teal">
            <span>{cta}</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>
      ))}
    </section>
  );
}
