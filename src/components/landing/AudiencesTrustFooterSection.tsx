import * as React from 'react';
import {
  ArrowRight,
  Bike,
  ExternalLink,
  GraduationCap,
  HeartHandshake,
  ShieldAlert,
  Users,
  Wind,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui';

const AUDIENCE_CARDS = [
  {
    enTitle: 'Families & Caregivers',
    hiTitle: 'परिवार और अभिभावक',
    enDesc:
      'Decide morning school departure precautions, clean-room setup, and evening play windows calmly.',
    hiDesc: 'सुबह स्कूल जाने की सावधानी, क्लीन-रूम और शाम खेलने का समय सहजता से तय करें।',
    Icon: Users,
  },
  {
    enTitle: 'Students & Commuters',
    hiTitle: 'छात्र और दैनिक यात्री',
    enDesc:
      'Know when walking or cycling is safe versus when covered transit lowers particulate exposure.',
    hiDesc: 'जानें कि पैदल/साइकिल कब उपयुक्त है और कब ढका हुआ परिवहन बेहतर है।',
    Icon: Bike,
  },
  {
    enTitle: 'Schools & Coordinators',
    hiTitle: 'विद्यालय और समन्वयक',
    enDesc:
      'Draft clear, privacy-safe parent notices around outdoor sports, assembly timing, and ventilation.',
    hiDesc: 'बाहरी खेल, प्रार्थना सभा और वेंटिलेशन पर अभिभावकों के लिए स्पष्ट सूचना तैयार करें।',
    Icon: GraduationCap,
  },
  {
    enTitle: 'Housing Societies & RWAs',
    hiTitle: 'आवासीय सोसायटी और RWA',
    enDesc:
      'Share concise Hindi or English WhatsApp/SMS advisories for seniors, families, and outdoor staff.',
    hiDesc: 'वरिष्ठ नागरिकों, परिवारों और बाहरी कर्मचारियों के लिए WhatsApp/SMS सलाह साझा करें।',
    Icon: HeartHandshake,
  },
];

const FAQ_ITEMS = [
  {
    id: 'what-is',
    qEn: 'What is AarogyaAir?',
    qHi: 'आरोग्यएयर क्या है?',
    aEn: 'AarogyaAir turns live air-quality measurements and 5-day hourly forecasts into calm, household-aware daily precautions for Indian families, commuters, schools, and communities.',
    aHi: 'आरोग्यएयर लाइव वायु-गुणवत्ता और 5-दिवसीय पूर्वानुमान को भारतीय परिवारों, यात्रियों, विद्यालयों और समुदायों के लिए सरल दैनिक सुरक्षा सुझावों में बदलता है।',
  },
  {
    id: 'data-source',
    qEn: 'Where does air-quality data come from?',
    qHi: 'वायु गुणवत्ता डेटा कहाँ से आता है?',
    aEn: 'Readings and 5-day hourly forecasts come from Open-Meteo Air Quality API. Indian CPCB-style AQI sub-indices and CAQM GRAP stages are computed transparently from those concentrations, while US EPA and European AQI are shown separately.',
    aHi: 'वायु गुणवत्ता डेटा और पूर्वानुमान Open-Meteo API से प्राप्त किए जाते हैं। भारतीय CPCB उप-सूचकांक और GRAP चरण इन्हीं सांद्रताओं से गणना किए जाते हैं।',
  },
  {
    id: 'forecasts',
    qEn: 'Are forecasts guaranteed?',
    qHi: 'क्या पूर्वानुमान 100% निश्चित होते हैं?',
    aEn: 'No. Atmospheric forecasts are modelled regional estimates and can shift rapidly with local wind, traffic, or seasonal burning. AarogyaAir shows data timestamps, confidence levels, and source limitations clearly.',
    aHi: 'नहीं। मौसम व वायु गुणवत्ता पूर्वानुमान क्षेत्रीय मॉडल अनुमान हैं और स्थानीय हवा या यातायात से बदल सकते हैं।',
  },
  {
    id: 'medical',
    qEn: 'Does AarogyaAir provide medical advice?',
    qHi: 'क्या आरोग्यएयर चिकित्सा सलाह देता है?',
    aEn: 'No. AarogyaAir provides general environmental precaution guidance aligned with CPCB, WHO, and US EPA references. It never diagnoses conditions, prescribes medication, or replaces your doctor.',
    aHi: 'नहीं। आरोग्यएयर केवल CPCB, WHO और US EPA संदर्भों पर आधारित सामान्य पर्यावरणीय सावधानियाँ बताता है। यह किसी रोग का निदान या दवा का सुझाव नहीं देता।',
  },
  {
    id: 'family',
    qEn: 'Can I use it for my family?',
    qHi: 'क्या मैं इसे अपने परिवार के लिए उपयोग कर सकता/सकती हूँ?',
    aEn: 'Yes. Add non-identifying household members (child, adult, older adult) with sensitivity categories and resources without entering names, addresses, or medical records.',
    aHi: 'हाँ। आप बिना नाम, घर का पता या मेडिकल रिकॉर्ड डाले परिवार के सदस्यों की संवेदनशीलता और संसाधनों के आधार पर योजना बना सकते हैं।',
  },
  {
    id: 'location-denied',
    qEn: 'What happens if I deny location permission?',
    qHi: 'यदि मैं लोकेशन अनुमति न दूँ तो क्या होगा?',
    aEn: 'AarogyaAir works completely without GPS permission. Search any city or pick from preset Indian cities at any time.',
    aHi: 'आरोग्यएयर GPS अनुमति के बिना भी पूरी तरह काम करता है। आप किसी भी समय शहर खोज सकते हैं या प्रमुख शहरों में से चुन सकते हैं।',
  },
];

function AudiencesBand({ isHindi }: { isHindi: boolean }): React.ReactElement {
  return (
    <section
      id="audiences"
      className="border-t border-border-subtle bg-surface-elevated/60 py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-teal">
            {isHindi ? 'किसके लिए बनाया गया' : 'Who Uses AarogyaAir'}
          </p>
          <h2 className="font-heading text-2xl font-extrabold text-text-heading sm:text-3xl">
            {isHindi
              ? 'घरों, छात्रों, विद्यालयों और समुदायों के लिए व्यावहारिक सुरक्षा'
              : 'Built for real Indian households, schools, and neighbourhoods'}
          </h2>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCE_CARDS.map(({ enTitle, hiTitle, enDesc, hiDesc, Icon }) => (
            <Card key={enTitle} surface="primary">
              <CardHeader className="pb-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-control bg-surface-sky text-info">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <CardTitle className="pt-2 text-base">
                  {isHindi ? hiTitle : enTitle}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-text-secondary">
                  {isHindi ? hiDesc : enDesc}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function TrustAndFaqBand({ isHindi }: { isHindi: boolean }): React.ReactElement {
  return (
    <>
      <section id="trust" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="rounded-panel border border-border-subtle bg-surface-primary p-6 shadow-card sm:p-8">
          <h2 className="font-heading text-2xl font-extrabold text-text-heading">
            {isHindi
              ? 'विश्वास, पारदर्शिता और डेटा सीमाएँ'
              : 'Trust, Transparency & Scientific Limits'}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-text-heading">
                {isHindi ? 'डेटा स्रोत और ताज़गी' : 'Data Sources & Freshness'}
              </h3>
              <p className="text-sm leading-relaxed text-text-secondary">
                {isHindi
                  ? 'प्रत्येक कार्ड में डेटा का समय, स्रोत (Open-Meteo) और 15-मिनट कैश स्थिति साफ़ दिखाई जाती है।'
                  : 'Every reading displays its timestamp, Open-Meteo source, and stale/offline cache notices when upstream services fail.'}
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-text-heading">
                {isHindi ? 'अनुमान बनाम चिकित्सा सलाह' : 'Estimates vs. Medical Advice'}
              </h3>
              <p className="text-sm leading-relaxed text-text-secondary">
                {isHindi
                  ? 'संपर्क और पूर्वानुमान केवल अनुमान हैं। आरोग्यएयर कभी निदान या दवा सलाह नहीं देता।'
                  : 'Forecasts and exposure outputs are non-clinical estimates. AarogyaAir never provides medical diagnoses or treatment plans.'}
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-text-heading">
                {isHindi ? 'स्थान अनुमति और गोपनीयता' : 'Location Permission & Privacy'}
              </h3>
              <p className="text-sm leading-relaxed text-text-secondary">
                {isHindi
                  ? 'लोकेशन अनुमति पूरी तरह वैकल्पिक है। बिना नाम, फ़ोन नंबर या सटीक पते के उपयोग करें।'
                  : 'Location access is optional — pick any city manually anytime. Personal names and home addresses are never required.'}
              </p>
            </div>
          </div>
        </div>
      </section>
      <section id="faq" className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
        <h2 className="font-heading text-2xl font-extrabold text-text-heading sm:text-3xl">
          {isHindi ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions'}
        </h2>
        <div className="mt-6 rounded-panel border border-border-subtle bg-surface-primary px-6 py-2 shadow-card">
          <Accordion type="single" collapsible>
            {FAQ_ITEMS.map((item) => (
              <AccordionItem key={item.id} value={item.id}>
                <AccordionTrigger className="text-base font-semibold text-text-heading">
                  {isHindi ? item.qHi : item.qEn}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-text-secondary">
                  {isHindi ? item.aHi : item.aEn}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </>
  );
}

const FOOTER_PRODUCT_LINKS = [
  { to: '/app', label: 'Daily Protection Plan' },
  { to: '/app/indoor', label: 'Indoor Air Coach' },
  { to: '/app/emissions', label: 'Low-Emission Choices' },
  { to: '/app/community', label: 'Community Advisory' },
];

const FOOTER_STANDARD_LINKS = [
  {
    href: 'https://open-meteo.com/en/docs/air-quality-api',
    label: 'Open-Meteo Air Quality',
  },
  { href: 'https://cpcb.nic.in/AQI_Bulletin.html', label: 'CPCB AQI Reference' },
  {
    href: 'https://www.who.int/publications/i/item/9789240034228',
    label: 'WHO 2021 Guidelines',
  },
];

function FooterNavColumns({ isHindi }: { isHindi: boolean }): React.ReactElement {
  return (
    <>
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-text-heading">
          {isHindi ? 'उत्पाद' : 'Product'}
        </p>
        <ul className="space-y-1 text-xs">
          {FOOTER_PRODUCT_LINKS.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="inline-flex min-h-[28px] items-center hover:underline"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-text-heading">
          {isHindi ? 'डेटा और नियम' : 'Trust & Governance'}
        </p>
        <ul className="space-y-1 text-xs">
          <li>
            <a
              href="#trust"
              className="inline-flex min-h-[28px] items-center hover:underline"
            >
              Data Source Attribution
            </a>
          </li>
          <li>
            <Link
              to="/app/settings"
              className="inline-flex min-h-[28px] items-center hover:underline"
            >
              Privacy & AI Safeguards
            </Link>
          </li>
          <li>
            <a
              href="#faq"
              className="inline-flex min-h-[28px] items-center hover:underline"
            >
              FAQ & Limitations
            </a>
          </li>
        </ul>
      </div>
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-text-heading">
          {isHindi ? 'मानक संदर्भ' : 'Standards'}
        </p>
        <ul className="space-y-1 text-xs">
          {FOOTER_STANDARD_LINKS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[28px] items-center gap-1 hover:underline"
              >
                {item.label} <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function LandingFooter({ isHindi }: { isHindi: boolean }): React.ReactElement {
  return (
    <footer className="border-t border-border-subtle bg-surface-primary py-10 text-sm text-text-secondary">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-heading text-base font-extrabold text-text-heading">
              <Wind className="h-5 w-5 text-teal" aria-hidden="true" />
              <span>AarogyaAir</span>
            </div>
            <p className="text-xs leading-relaxed text-text-muted">
              {isHindi
                ? 'आपके परिवार का शीतकालीन स्मॉग सह-पायलट।'
                : 'Calm, actionable daily air-quality intelligence for families, schools, and communities.'}
            </p>
          </div>
          <FooterNavColumns isHindi={isHindi} />
        </div>
        <div className="flex flex-col gap-3 border-t border-border-subtle pt-6 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2">
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-amber"
              aria-hidden="true"
            />
            <span>
              Medical Disclaimer: AarogyaAir offers general informational air-quality
              guidance only — not medical advice, diagnosis, or treatment.
            </span>
          </p>
          <p className="shrink-0">
            © {new Date().getFullYear()} AarogyaAir · MIT License
          </p>
        </div>
      </div>
    </footer>
  );
}

export function AudiencesTrustFooterSection({
  lang,
}: {
  lang: 'en' | 'hi';
}): React.ReactElement {
  const isHindi = lang === 'hi';
  return (
    <>
      <AudiencesBand isHindi={isHindi} />
      <TrustAndFaqBand isHindi={isHindi} />
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-panel border border-sage bg-surface-mint p-6 sm:p-10 md:flex-row md:items-center">
          <div className="max-w-xl space-y-2">
            <h2 className="font-heading text-2xl font-extrabold text-text-heading sm:text-3xl">
              {isHindi
                ? 'आज अपने परिवार की दैनिक सुरक्षा योजना बनाएँ'
                : 'Start your family’s daily air protection plan in under a minute'}
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              {isHindi
                ? 'सीधे डैशबोर्ड खोलें या खाता बनाकर अपनी प्राथमिकताएँ सुरक्षित रखें।'
                : 'Open the live dashboard right away or create an account to save your routine.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/app/onboarding"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-teal px-6 py-3 text-base font-semibold text-teal-ink shadow-sm hover:bg-teal-solid"
            >
              <span>{isHindi ? 'शहर चुनें और शुरू करें' : 'Set up location'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/signup">
              <Button variant="outline" size="lg">
                {isHindi ? 'खाता बनाएँ' : 'Create account'}
              </Button>
            </Link>
          </div>
        </div>
      </section>
      <LandingFooter isHindi={isHindi} />
    </>
  );
}
