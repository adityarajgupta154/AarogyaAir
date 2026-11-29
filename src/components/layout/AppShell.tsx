import * as React from 'react';
import {
  Activity,
  Bell,
  Bike,
  GraduationCap,
  Home,
  Languages,
  LogIn,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Mic,
  Route as RouteIcon,
  Settings,
  ShieldAlert,
  SlidersHorizontal,
  Users,
  Wind,
  WifiOff,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useProfile } from '@/context/ProfileContext';
import { useRouteMetadata } from '@/hooks/useRouteMetadata';
import { t, type I18nKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export interface NavItem {
  to: string;
  labelKey: I18nKey;
  Icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/app', labelKey: 'nav.plan', Icon: Home },
  { to: '/app/exposure', labelKey: 'nav.exposure', Icon: Activity },
  { to: '/app/routes', labelKey: 'nav.routes', Icon: RouteIcon },
  { to: '/app/alerts', labelKey: 'nav.alerts', Icon: Bell },
  { to: '/app/simulator', labelKey: 'nav.simulator', Icon: SlidersHorizontal },
  { to: '/app/voice', labelKey: 'nav.voice', Icon: Mic },
  { to: '/app/school', labelKey: 'nav.school', Icon: GraduationCap },
  { to: '/app/profile', labelKey: 'nav.profile', Icon: Users },
  { to: '/app/indoor', labelKey: 'nav.indoor', Icon: Wind },
  { to: '/app/emissions', labelKey: 'nav.emissions', Icon: Bike },
  { to: '/app/community', labelKey: 'nav.community', Icon: Megaphone },
  { to: '/app/settings', labelKey: 'nav.settings', Icon: Settings },
];

function NavListLinks({
  lang,
  onNavigate,
}: {
  lang: 'en' | 'hi';
  onNavigate?: () => void;
}): React.ReactElement {
  return (
    <ul className="space-y-1">
      {NAV_ITEMS.map(({ to, labelKey, Icon }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={to === '/app'}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex min-h-[44px] items-center gap-3 rounded-control px-3 py-2 text-sm font-medium transition-colors duration-fast ease-calm',
                isActive
                  ? 'border border-sage bg-surface-mint font-semibold text-text-heading'
                  : 'text-text-secondary hover:bg-surface-elevated hover:text-text-heading',
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
            <span>{t(labelKey, lang)}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

function ShellHeaderControls({
  isOnline,
  locationLabel,
  lang,
  isAuthenticated,
  onToggleLang,
  onSignOut,
}: {
  isOnline: boolean;
  locationLabel?: string;
  lang: 'en' | 'hi';
  isAuthenticated: boolean;
  onToggleLang: () => void;
  onSignOut: () => void;
}): React.ReactElement {
  return (
    <div className="flex items-center gap-2">
      {!isOnline && (
        <span
          role="status"
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-fill bg-amber-surface px-2.5 py-1 text-xs font-semibold text-amber"
        >
          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Offline</span>
        </span>
      )}

      <Link
        to="/app/onboarding"
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-control border border-border-default bg-surface-primary px-3 py-1.5 text-xs font-semibold text-text-heading shadow-sm hover:border-border-strong hover:bg-surface-mint"
      >
        <MapPin className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
        <span className="max-w-[140px] truncate">
          {locationLabel ?? (lang === 'hi' ? 'स्थान चुनें' : 'Select city')}
        </span>
      </Link>

      <button
        type="button"
        onClick={onToggleLang}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-control border border-border-default bg-surface-primary px-3 py-1.5 text-xs font-semibold text-text-heading hover:border-border-strong hover:bg-surface-mint"
      >
        <Languages className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
        <span>{lang === 'en' ? 'हिं / EN' : 'EN / हिं'}</span>
        <span className="sr-only">
          {lang === 'en' ? ' Switch language to Hindi' : ' Switch language to English'}
        </span>
      </button>

      {isAuthenticated ? (
        <button
          type="button"
          onClick={onSignOut}
          aria-label={lang === 'hi' ? 'साइन आउट' : 'Sign out'}
          className="hidden min-h-[40px] items-center gap-1.5 rounded-control border border-border-default bg-surface-primary px-3 py-1.5 text-xs font-semibold text-text-heading hover:bg-surface-elevated sm:inline-flex"
        >
          <LogOut className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
          <span>{lang === 'hi' ? 'लॉग आउट' : 'Sign out'}</span>
        </button>
      ) : (
        <Link
          to="/login"
          className="hidden min-h-[40px] items-center gap-1.5 rounded-control border border-border-default bg-surface-primary px-3 py-1.5 text-xs font-semibold text-text-heading hover:bg-surface-mint sm:inline-flex"
        >
          <LogIn className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
          <span>{lang === 'hi' ? 'साइन इन' : 'Sign in'}</span>
        </Link>
      )}
    </div>
  );
}

function AppShellHeader({
  drawerOpen,
  onToggleDrawer,
  lang,
  isOnline,
  locationLabel,
  isAuthenticated,
  onToggleLang,
  onSignOut,
}: {
  drawerOpen: boolean;
  onToggleDrawer: () => void;
  lang: 'en' | 'hi';
  isOnline: boolean;
  locationLabel?: string;
  isAuthenticated: boolean;
  onToggleLang: () => void;
  onSignOut: () => void;
}): React.ReactElement {
  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface-primary/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleDrawer}
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-border-default bg-surface-primary text-text-heading hover:bg-surface-mint md:hidden"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-control text-text-heading hover:text-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-control border border-sage bg-surface-mint text-teal"
              aria-hidden="true"
            >
              <Wind className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-heading text-base font-extrabold leading-tight tracking-tight text-text-heading">
                {t('app.title', lang)}
              </span>
              <span className="hidden text-[11px] font-medium text-text-muted sm:block">
                {t('app.tagline', lang)}
              </span>
            </span>
          </Link>
        </div>
        <ShellHeaderControls
          isOnline={isOnline}
          locationLabel={locationLabel}
          lang={lang}
          isAuthenticated={isAuthenticated}
          onToggleLang={onToggleLang}
          onSignOut={onSignOut}
        />
      </div>
      {drawerOpen && (
        <nav
          aria-label="Mobile drawer navigation"
          className="border-t border-border-subtle bg-surface-primary px-4 py-3 md:hidden"
        >
          <NavListLinks lang={lang} onNavigate={onToggleDrawer} />
        </nav>
      )}
    </header>
  );
}

function MobileBottomNav({ lang }: { lang: 'en' | 'hi' }): React.ReactElement {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-border-subtle bg-surface-primary/95 backdrop-blur-sm md:hidden"
    >
      <ul className="grid grid-cols-6">
        {NAV_ITEMS.slice(0, 6).map(({ to, labelKey, Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/app'}
              className={({ isActive }) =>
                cn(
                  'flex min-h-[54px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium',
                  isActive ? 'font-semibold text-teal' : 'text-text-muted',
                )
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="max-w-[56px] truncate">{t(labelKey, lang)}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function AppShell(): React.ReactElement {
  useRouteMetadata();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { profile, lang, setLang } = useProfile();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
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

  const disclaimer =
    lang === 'hi'
      ? 'चिकित्सा अस्वीकरण: आरोग्यएयर CPCB, WHO और EPA मानकों पर आधारित सामान्य वायु-गुणवत्ता मार्गदर्शन प्रदान करता है — यह पेशेवर चिकित्सा सलाह, निदान या उपचार का विकल्प नहीं है।'
      : 'Medical Disclaimer: AarogyaAir provides general precautionary air-quality guidance based on CPCB, WHO, and US EPA standards. It is not a substitute for professional medical advice, diagnosis, or treatment.';

  return (
    <div className="min-h-screen bg-surface-base text-text-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-teal focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-teal-ink"
      >
        {t('nav.skip', lang)}
      </a>
      <AppShellHeader
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen((prev) => !prev)}
        lang={lang}
        isOnline={isOnline}
        locationLabel={profile?.location.label}
        isAuthenticated={Boolean(user)}
        onToggleLang={() => setLang(lang === 'en' ? 'hi' : 'en')}
        onSignOut={() => {
          void logout().then(() => navigate('/'));
        }}
      />
      <div className="mx-auto flex max-w-7xl flex-col md:flex-row">
        <nav
          aria-label="Primary navigation"
          className="hidden w-60 shrink-0 border-r border-border-subtle bg-surface-primary/80 p-4 md:block"
        >
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            {lang === 'hi' ? 'दैनिक सह-पायलट' : 'Daily Copilot'}
          </p>
          <NavListLinks lang={lang} />
        </nav>
        <main
          id="main-content"
          tabIndex={-1}
          className="min-w-0 flex-1 px-4 pb-24 pt-6 sm:px-8 md:pb-12"
        >
          <Outlet />
          <footer className="mt-12 rounded-card border border-border-subtle bg-surface-elevated px-4 py-3.5 text-xs text-text-secondary">
            <p className="flex items-start gap-2 leading-relaxed">
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-amber"
                aria-hidden="true"
              />
              <span>{disclaimer}</span>
            </p>
          </footer>
        </main>
      </div>
      <MobileBottomNav lang={lang} />
    </div>
  );
}
