import * as React from 'react';
import {
  Bike,
  Home,
  Languages,
  MapPin,
  Megaphone,
  Settings,
  ShieldAlert,
  Users,
  Wind,
  WifiOff,
} from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useProfile } from '@/context/ProfileContext';
import { t, type I18nKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  labelKey: I18nKey;
  Icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', labelKey: 'nav.plan', Icon: Home },
  { to: '/profile', labelKey: 'nav.profile', Icon: Users },
  { to: '/indoor', labelKey: 'nav.indoor', Icon: Wind },
  { to: '/emissions', labelKey: 'nav.emissions', Icon: Bike },
  { to: '/community', labelKey: 'nav.community', Icon: Megaphone },
  { to: '/settings', labelKey: 'nav.settings', Icon: Settings },
];

export function AppShell(): React.ReactElement {
  const { profile, lang, setLang } = useProfile();
  const [isOnline, setIsOnline] = React.useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  React.useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return (
    <div className="min-h-screen bg-surface-base text-text-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-teal focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-teal-ink"
      >
        {t('nav.skip', lang)}
      </a>

      {/* Top utility header */}
      <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface-primary">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-text-primary hover:text-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-control"
            >
              <span
                className="flex h-9 w-9 items-center justify-center rounded-control border border-teal/40 bg-teal-surface text-teal"
                aria-hidden="true"
              >
                <Wind className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-base font-bold leading-tight tracking-tight">
                  {t('app.title', lang)}
                </span>
                <span className="hidden text-[11px] text-text-muted sm:block">
                  {t('app.tagline', lang)}
                </span>
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {!isOnline && (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber/40 bg-amber-surface px-2.5 py-1 text-xs font-semibold text-amber"
              >
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Offline</span>
              </span>
            )}

            <Link
              to="/onboarding"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-control border border-border-default bg-surface-secondary px-3 py-1.5 text-xs font-medium text-text-primary hover:border-border-strong hover:bg-surface-elevated"
            >
              <MapPin className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
              <span className="max-w-[140px] truncate">
                {profile?.location.label ??
                  (lang === 'hi' ? 'स्थान चुनें' : 'Select city')}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              aria-label={
                lang === 'en' ? 'Switch language to Hindi' : 'Switch language to English'
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-control border border-border-default bg-surface-secondary px-3 py-1.5 text-xs font-semibold text-text-primary hover:border-border-strong hover:bg-surface-elevated"
            >
              <Languages className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
              <span>{lang === 'en' ? 'हिं / EN' : 'EN / हिं'}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl flex-col md:flex-row">
        {/* Desktop side navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden w-56 shrink-0 border-r border-border-subtle bg-surface-primary/60 p-4 md:block"
        >
          <ul className="space-y-1.5">
            {NAV_ITEMS.map(({ to, labelKey, Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-[44px] items-center gap-3 rounded-control px-3 py-2 text-sm font-medium transition-colors duration-fast ease-calm',
                      isActive
                        ? 'border border-teal/40 bg-teal-surface text-teal font-semibold'
                        : 'text-text-secondary hover:bg-surface-secondary hover:text-text-primary',
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t(labelKey, lang)}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Main route content */}
        <main
          id="main-content"
          tabIndex={-1}
          className="min-w-0 flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-10"
        >
          <Outlet />

          {/* Persistent medical disclaimer */}
          <footer className="mt-10 border-t border-border-subtle pt-5 text-xs text-text-muted">
            <p className="flex items-start gap-2 leading-relaxed">
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-amber"
                aria-hidden="true"
              />
              <span>
                {lang === 'hi'
                  ? 'चिकित्सा अस्वीकरण: आरोग्यएयर CPCB, WHO और EPA मानकों पर आधारित सामान्य वायु-गुणवत्ता मार्गदर्शन प्रदान करता है — यह पेशेवर चिकित्सा सलाह, निदान या उपचार का विकल्प नहीं है।'
                  : 'Medical Disclaimer: AarogyaAir provides general precautionary air-quality guidance based on CPCB, WHO, and US EPA standards. It is not a substitute for professional medical advice, diagnosis, or treatment.'}
              </span>
            </p>
          </footer>
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-border-subtle bg-surface-primary md:hidden"
      >
        <ul className="grid grid-cols-6">
          {NAV_ITEMS.map(({ to, labelKey, Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[54px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium',
                    isActive ? 'text-teal font-semibold' : 'text-text-muted',
                  )
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="truncate max-w-[56px]">{t(labelKey, lang)}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
