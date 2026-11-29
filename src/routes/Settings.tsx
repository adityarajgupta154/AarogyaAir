import * as React from 'react';
import { ExternalLink, Lock, LogOut, Trash2, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Select,
  useToast,
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useProfile } from '@/context/ProfileContext';
import {
  DeleteAccountModal,
  DeleteProfileModal,
} from '@/features/settings/SettingsModals';
import type { PreferredLanguage } from '@/types';

const SOURCES = [
  { label: 'CPCB National AQI Bulletin', url: 'https://cpcb.nic.in/AQI_Bulletin.html' },
  { label: 'CAQM GRAP Stages (Delhi-NCR)', url: 'https://caqm.nic.in' },
  {
    label: 'WHO Global Air Quality Guidelines 2021',
    url: 'https://www.who.int/publications/i/item/9789240034228',
  },
  {
    label: 'US EPA Guide to Air Cleaners in the Home',
    url: 'https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home',
  },
  {
    label: 'Open-Meteo Air Quality API',
    url: 'https://open-meteo.com/en/docs/air-quality-api',
  },
];

const SETTINGS_COPY = {
  en: {
    title: 'Settings & Privacy',
    subtitle:
      'Manage language preference, cached data, consent, and authoritative standards.',
    acctTitle: 'Account & Authentication',
    guestLabel: 'Guest / Local Demo Session',
    signOut: 'Sign out',
    delAcct: 'Delete account',
    signInLink: 'Sign in or create account',
    langTitle: 'Language',
    prefLang: 'Preferred language',
    privacyTitle: 'Privacy & AI Data Safeguards',
    privacyBody:
      'Your names, exact home addresses, and phone numbers are never collected or sent to any AI model.',
    clearCache: 'Clear cached air data',
    delProfile: 'Delete household profile',
    sourcesTitle: 'Authoritative References',
    cacheCleared: 'Local air-quality cache cleared',
    profDeleted: 'Profile deleted',
    acctDeleted: 'Account deleted',
  },
  hi: {
    title: 'सेटिंग्स और गोपनीयता',
    subtitle: 'भाषा प्राथमिकता, डेटा गोपनीयता नियम और आधिकारिक स्वास्थ्य स्रोत प्रबंधित करें।',
    acctTitle: 'खाता और प्रमाणन',
    guestLabel: 'अतिथि डेमो सत्र',
    signOut: 'साइन आउट',
    delAcct: 'खाता हटाएँ',
    signInLink: 'साइन इन या खाता बनाएँ',
    langTitle: 'भाषा',
    prefLang: 'पसंदीदा भाषा',
    privacyTitle: 'गोपनीयता और AI डेटा सीमाएँ',
    privacyBody:
      'आपका नाम, घर का सटीक पता या फ़ोन नंबर कभी एकत्र या AI मॉडल को नहीं भेजा जाता।',
    clearCache: 'कैश साफ़ करें',
    delProfile: 'प्रोफ़ाइल हटाएँ',
    sourcesTitle: 'आधिकारिक संदर्भ स्रोत',
    cacheCleared: 'स्थानीय कैश साफ़ हो गया',
    profDeleted: 'प्रोफ़ाइल हटाई गई',
    acctDeleted: 'खाता हटाया गया',
  },
} as const;

function AccountCard({
  lang,
  email,
  isConfigured,
  onLogout,
  onOpenDelete,
}: {
  lang: PreferredLanguage;
  email: string | null;
  isConfigured: boolean;
  onLogout: () => void;
  onOpenDelete: () => void;
}): React.ReactElement {
  const c = SETTINGS_COPY[lang];
  return (
    <Card surface="secondary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCheck className="h-4 w-4 text-teal" aria-hidden="true" />
          <span>{c.acctTitle}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-text-secondary">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={email !== null ? 'safe' : 'info'}>
            {email !== null ? email || 'Signed in' : c.guestLabel}
          </Badge>
          <span className="text-xs text-text-muted">
            {isConfigured
              ? 'Firebase Auth active (aarogyaair-8e41a)'
              : 'Firebase API key not set in env'}
          </span>
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          {email !== null ? (
            <>
              <Button variant="secondary" size="sm" onClick={onLogout}>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{c.signOut}</span>
              </Button>
              <Button variant="danger" size="sm" onClick={onOpenDelete}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>{c.delAcct}</span>
              </Button>
            </>
          ) : (
            <Link to="/login">
              <Button variant="secondary" size="sm">
                {c.signInLink}
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function SourcesReferenceCard({ lang }: { lang: PreferredLanguage }): React.ReactElement {
  return (
    <Card surface="secondary">
      <CardHeader>
        <CardTitle>{SETTINGS_COPY[lang].sourcesTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2 text-sm">
          {SOURCES.map((src) => (
            <li key={src.url}>
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-info hover:underline"
              >
                <span>{src.label}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export default function SettingsPage(): React.ReactElement {
  const { user, isConfigured, logout, deleteAccount } = useAuth();
  const { profile, lang, setLang, deleteProfile } = useProfile();
  const { notify } = useToast();
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [accountDeleteOpen, setAccountDeleteOpen] = React.useState(false);
  const [reauthPassword, setReauthPassword] = React.useState('');
  const [accountDeleteError, setAccountDeleteError] = React.useState<string | null>(null);
  const c = SETTINGS_COPY[lang];

  const handleClearCache = (): void => {
    try {
      localStorage.removeItem('aarogyaair_last_aqi_v1');
    } catch {
      /* ignore */
    }
    notify({ title: c.cacheCleared, variant: 'info' });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold text-text-primary">{c.title}</h1>
        <p className="text-sm text-text-secondary">{c.subtitle}</p>
      </header>
      <AccountCard
        lang={lang}
        email={user ? (user.email ?? '') : null}
        isConfigured={isConfigured}
        onLogout={() => {
          void logout();
        }}
        onOpenDelete={() => setAccountDeleteOpen(true)}
      />
      <Card surface="secondary">
        <CardHeader>
          <CardTitle>{c.langTitle}</CardTitle>
        </CardHeader>
        <CardContent className="max-w-xs">
          <Select
            label={c.prefLang}
            value={lang}
            onValueChange={(v) => setLang(v as PreferredLanguage)}
            options={[
              { value: 'en', label: 'English' },
              { value: 'hi', label: 'हिन्दी (Hindi)' },
            ]}
          />
        </CardContent>
      </Card>
      <Card surface="secondary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-teal" aria-hidden="true" />
            <span>{c.privacyTitle}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-text-secondary">
          <p>{c.privacyBody}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button variant="secondary" size="md" onClick={handleClearCache}>
              {c.clearCache}
            </Button>
            {profile && (
              <Button variant="danger" size="md" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>{c.delProfile}</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
      <SourcesReferenceCard lang={lang} />
      <DeleteProfileModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        isHindi={lang === 'hi'}
        onConfirm={() => {
          void deleteProfile().then(() => {
            setDeleteOpen(false);
            notify({ title: c.profDeleted, variant: 'info' });
          });
        }}
      />
      <DeleteAccountModal
        open={accountDeleteOpen}
        onOpenChange={setAccountDeleteOpen}
        password={reauthPassword}
        errorMsg={accountDeleteError}
        onPasswordChange={setReauthPassword}
        isHindi={lang === 'hi'}
        onConfirm={() => {
          setAccountDeleteError(null);
          void deleteAccount(reauthPassword)
            .then(() => {
              setAccountDeleteOpen(false);
              setReauthPassword('');
              notify({ title: c.acctDeleted, variant: 'info' });
            })
            .catch((err) => {
              setAccountDeleteError(
                err instanceof Error ? err.message : 'Unable to delete account.',
              );
            });
        }}
      />
    </div>
  );
}
