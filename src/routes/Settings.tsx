import * as React from 'react';
import { ExternalLink, Lock, Trash2 } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Modal,
  Select,
  useToast,
} from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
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
  { label: 'Open-Meteo Air Quality API', url: 'https://open-meteo.com/en/docs/air-quality-api' },
];

export default function SettingsPage(): React.ReactElement {
  const { profile, lang, setLang, deleteProfile } = useProfile();
  const { notify } = useToast();
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const handleClearCache = (): void => {
    try {
      localStorage.removeItem('aarogyaair_last_aqi_v1');
    } catch {
      // ignore
    }
    notify({
      title: lang === 'hi' ? 'स्थानीय कैश साफ़ हो गया' : 'Local air-quality cache cleared',
      variant: 'info',
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold text-text-primary">
          {lang === 'hi' ? 'सेटिंग्स और गोपनीयता' : 'Settings & Privacy'}
        </h1>
        <p className="text-sm text-text-secondary">
          {lang === 'hi'
            ? 'भाषा प्राथमिकता, डेटा गोपनीयता नियम और आधिकारिक स्वास्थ्य स्रोत प्रबंधित करें।'
            : 'Manage language preference, cached data, consent, and authoritative standards.'}
        </p>
      </header>

      <Card surface="secondary">
        <CardHeader>
          <CardTitle>{lang === 'hi' ? 'भाषा' : 'Language'}</CardTitle>
        </CardHeader>
        <CardContent className="max-w-xs">
          <Select
            label={lang === 'hi' ? 'पसंदीदा भाषा' : 'Preferred language'}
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
            <span>
              {lang === 'hi' ? 'गोपनीयता और AI डेटा सीमाएँ' : 'Privacy & AI Data Safeguards'}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-text-secondary">
          <p>
            {lang === 'hi'
              ? 'आपका नाम, घर का सटीक पता या फ़ोन नंबर कभी एकत्र या AI मॉडल को नहीं भेजा जाता। केवल क्षेत्र-स्तरीय स्थान और आयु/संवेदनशीलता श्रेणियाँ साझा की जाती हैं।'
              : 'Your names, exact home addresses, and phone numbers are never collected or sent to any AI model. Only area-level city labels and non-identifying sensitivity categories are used.'}
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Button variant="secondary" size="md" onClick={handleClearCache}>
              {lang === 'hi' ? 'कैश साफ़ करें' : 'Clear cached air data'}
            </Button>

            {profile && (
              <Button
                variant="danger"
                size="md"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>{lang === 'hi' ? 'प्रोफ़ाइल हटाएँ' : 'Delete household profile'}</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card surface="secondary">
        <CardHeader>
          <CardTitle>
            {lang === 'hi' ? 'आधिकारिक संदर्भ स्रोत' : 'Authoritative References'}
          </CardTitle>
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

      <Modal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={lang === 'hi' ? 'प्रोफ़ाइल हटाएँ?' : 'Delete household profile?'}
        description={
          lang === 'hi'
            ? 'यह सभी स्थानीय और सर्वर-सहेजे गए प्रोफ़ाइल डेटा को तुरंत हटा देगा।'
            : 'This permanently deletes your stored household profile and sensitivity settings.'
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
              {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                void deleteProfile().then(() => {
                  setDeleteOpen(false);
                  notify({
                    title: lang === 'hi' ? 'प्रोफ़ाइल हटाई गई' : 'Profile deleted',
                    variant: 'info',
                  });
                });
              }}
            >
              {lang === 'hi' ? 'स्थायी रूप से हटाएँ' : 'Delete permanently'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-text-secondary">
          {lang === 'hi'
            ? 'हटाने के बाद आप कभी भी नया प्रोफ़ाइल बना सकते हैं।'
            : 'You can set up a fresh location and profile anytime.'}
        </p>
      </Modal>
    </div>
  );
}
