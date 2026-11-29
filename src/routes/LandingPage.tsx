import * as React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AudiencesTrustFooterSection } from '@/components/landing/AudiencesTrustFooterSection';
import { HeroSection } from '@/components/landing/HeroSection';
import { Navbar } from '@/components/landing/Navbar';
import { TrustAndStepsSection } from '@/components/landing/TrustAndStepsSection';
import { Button, Modal } from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import { useRouteMetadata } from '@/hooks/useRouteMetadata';

export default function LandingPage(): React.ReactElement {
  useRouteMetadata();
  const { lang, setLang } = useProfile();
  const [demoOpen, setDemoOpen] = React.useState(false);

  return (
    <div id="top" className="min-h-screen bg-surface-base text-text-primary">
      <a
        href="#landing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-teal focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-teal-ink"
      >
        {lang === 'hi' ? 'मुख्य सामग्री पर जाएँ' : 'Skip to main content'}
      </a>

      <Navbar lang={lang} onToggleLang={() => setLang(lang === 'en' ? 'hi' : 'en')} />

      <main id="landing-main" tabIndex={-1}>
        <HeroSection lang={lang} onWatchDemo={() => setDemoOpen(true)} />

        <Modal
          open={demoOpen}
          onOpenChange={setDemoOpen}
          title={
            lang === 'hi'
              ? 'आरोग्यएयर डेमो — दैनिक वायु सुरक्षा सह-पायलट'
              : 'AarogyaAir Walkthrough — Family Air Protection Copilot'
          }
          description={
            lang === 'hi'
              ? 'जानें कि आरोग्यएयर रीयल-टाइम डेटा को व्यावहारिक घरेलू और यातायात निर्णयों में कैसे बदलता है।'
              : 'See how AarogyaAir turns Open-Meteo hourly air quality and CPCB breakpoints into calm daily precautions.'
          }
          footer={
            <>
              <Button variant="outline" onClick={() => setDemoOpen(false)}>
                {lang === 'hi' ? 'बंद करें' : 'Close'}
              </Button>
              <Link to="/app" onClick={() => setDemoOpen(false)}>
                <Button variant="primary" className="gap-1.5">
                  <span>
                    {lang === 'hi' ? 'लाइव अतिथि डेमो खोलें' : 'Launch Guest Demo'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            </>
          }
        >
          <ol className="space-y-3 text-sm text-text-secondary">
            <li className="rounded-card border border-border-subtle bg-surface-elevated p-3">
              <p className="font-bold text-text-heading">
                {lang === 'hi'
                  ? '1. शहर चुनें या स्थान उपयोग करें'
                  : '1. Choose any Indian city or area'}
              </p>
              <p className="mt-0.5 text-xs">
                {lang === 'hi'
                  ? 'बिना मेडिकल रिकॉर्ड या घर के पते के तुरंत CPCB AQI और PM2.5 पूर्वानुमान देखें।'
                  : 'Inspect transparent CPCB-mapped AQI, PM2.5/PM10 levels, and next cleaner outdoor window.'}
              </p>
            </li>
            <li className="rounded-card border border-border-subtle bg-surface-elevated p-3">
              <p className="font-bold text-text-heading">
                {lang === 'hi'
                  ? '2. परिवार सुरक्षा और इनडोर कोच'
                  : '2. Household plan & EPA Indoor Coach'}
              </p>
              <p className="mt-0.5 text-xs">
                {lang === 'hi'
                  ? 'बच्चों, बुजुर्गों और संवेदनशील सदस्यों के लिए समय-आधारित योजना और HEPA CADR आकार प्राप्त करें।'
                  : 'Generate member-aware timing windows, US EPA 2/3 CADR sizing, and safe ventilation alerts.'}
              </p>
            </li>
            <li className="rounded-card border border-border-subtle bg-surface-elevated p-3">
              <p className="font-bold text-text-heading">
                {lang === 'hi'
                  ? '3. रूट तुलना, वॉइस AI और स्कूल मोड'
                  : '3. Smart Routes, Voice AI & School Mode'}
              </p>
              <p className="mt-0.5 text-xs">
                {lang === 'hi'
                  ? 'मार्गों की तुलना करें, हिंदी/अंग्रेज़ी में पूछें, या RWA व स्कूल सलाह साझा करें।'
                  : 'Compare commute alternatives, query the grounded bilingual Voice Copilot, or publish RWA/school advisories.'}
              </p>
            </li>
          </ol>
        </Modal>

        <TrustAndStepsSection lang={lang} />
        <AudiencesTrustFooterSection lang={lang} />
      </main>
    </div>
  );
}
