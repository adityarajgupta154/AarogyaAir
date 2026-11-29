import * as React from 'react';
import {
  Activity,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Home,
  MapPin,
  Megaphone,
  Mic,
  Route as RouteIcon,
  ShieldCheck,
  SlidersHorizontal,
  Wind,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    enTitle: 'Choose your location',
    hiTitle: 'अपना स्थान चुनें',
    enDesc:
      'Pick an Indian city or allow location access for area-level coordinates — no street address required.',
    hiDesc:
      'भारतीय शहर चुनें या क्षेत्र-स्तरीय निर्देशांक के लिए स्थान अनुमति दें — घर के पते की आवश्यकता नहीं।',
    Icon: MapPin,
  },
  {
    step: '02',
    enTitle: 'Understand air quality',
    hiTitle: 'वायु गुणवत्ता समझें',
    enDesc:
      'View CPCB-aligned AQI alongside PM2.5, PM10, NO₂, O₃, and 5-day hourly forecasts.',
    hiDesc:
      'PM2.5, PM10, NO₂, O₃ और 5-दिवसीय प्रति घंटा पूर्वानुमान के साथ CPCB-आधारित AQI देखें।',
    Icon: Wind,
  },
  {
    step: '03',
    enTitle: 'Receive personalized guidance',
    hiTitle: 'व्यक्तिगत मार्गदर्शन पाएँ',
    enDesc:
      'Our deterministic risk engine adapts guidance to household ages, sensitivities, and purifier/mask resources.',
    hiDesc:
      'हमारा नियम-आधारित जोखिम इंजन परिवार की आयु, संवेदनशीलता और संसाधनों के अनुसार सलाह देता है।',
    Icon: ShieldCheck,
  },
  {
    step: '04',
    enTitle: 'Make informed daily decisions',
    hiTitle: 'दैनिक सुरक्षित निर्णय लें',
    enDesc:
      'Time outdoor errands around cleaner windows, size your HEPA clean room, and share community notices.',
    hiDesc: 'स्वच्छ समय के अनुसार बाहरी काम तय करें, HEPA क्लीन रूम सेट करें और समुदाय सलाह साझा करें।',
    Icon: CheckCircle2,
  },
];

const FEATURE_MODULES = [
  {
    enTitle: 'Live Air Quality & CPCB Mapping',
    hiTitle: 'लाइव वायु गुणवत्ता और CPCB मैपिंग',
    enDesc:
      'Real-time PM2.5, PM10, NO₂, O₃, CO, dust, US/EU AQI references, and CAQM GRAP stages.',
    hiDesc: 'रीयल-टाइम PM2.5, PM10, NO₂, O₃, CO, धूल और CAQM GRAP चरण।',
    Icon: Wind,
  },
  {
    enTitle: 'Family Protection Plan',
    hiTitle: 'परिवार सुरक्षा योजना',
    enDesc:
      'Time-slotted guidance tailored to children, older adults, asthma/COPD sensitivity, and home resources.',
    hiDesc: 'बच्चों, वरिष्ठ नागरिकों और अस्थमा/COPD संवेदनशीलता के अनुरूप समयबद्ध सलाह।',
    Icon: Home,
  },
  {
    enTitle: 'Indoor Air Coach',
    hiTitle: 'इनडोर वायु कोच',
    enDesc:
      'US EPA two-thirds CADR purifier sizer, safe ventilation windows, and indoor source checklist.',
    hiDesc: 'US EPA दो-तिहाई CADR कैलकुलेटर, सुरक्षित वेंटिलेशन और इनडोर स्रोत जांच।',
    Icon: ShieldCheck,
  },
  {
    enTitle: 'Low-Emission & Community Advisories',
    hiTitle: 'कम-उत्सर्जन और सामुदायिक सलाह',
    enDesc:
      'AQI-gated travel shift calculator and privacy-safe WhatsApp/SMS community notices.',
    hiDesc: 'AQI-सुरक्षित यात्रा बचत कैलकुलेटर और गोपनीयता-सुरक्षित WhatsApp/SMS सूचनाएँ।',
    Icon: Megaphone,
  },
  {
    enTitle: 'Personal Exposure Intelligence',
    hiTitle: 'व्यक्तिगत संपर्क विश्लेषण',
    enDesc:
      'Log daily outdoor and indoor routines to visualize estimated exposure timelines and weekly trends.',
    hiDesc: 'दैनिक गतिविधियों को लॉग कर अनुमानित संपर्क समयरेखा और साप्ताहिक रुझान देखें।',
    Icon: Activity,
  },
  {
    enTitle: 'Smart Pollution-Aware Routes',
    hiTitle: 'स्मार्ट मार्ग तुलना',
    enDesc:
      'Compare walking, cycling, transit, and driving routes using available regional air-quality context.',
    hiDesc: 'उपलब्ध क्षेत्रीय वायु गुणवत्ता डेटा के साथ यात्रा मार्गों की तुलना करें।',
    Icon: RouteIcon,
  },
  {
    enTitle: 'Predictive Air Alerts',
    hiTitle: 'पूर्वानुमान-आधारित अलर्ट',
    enDesc:
      'Configurable AQI thresholds, quiet hours, morning/evening digests, and forecast spike alerts.',
    hiDesc: 'कस्टम AQI सीमा, शांत घंटे और पूर्वानुमान चेतावनी।',
    Icon: BellRing,
  },
  {
    enTitle: 'What-If Environmental Lab',
    hiTitle: 'व्हाट-इफ सिम्युलेटर',
    enDesc:
      'Explore how shifting outdoor timings, transport modes, or filtration affects estimated exposure.',
    hiDesc: 'बाहरी समय, वाहन विकल्प या फ़िल्ट्रेशन बदलने का अनुमानित प्रभाव देखें।',
    Icon: SlidersHorizontal,
  },
  {
    enTitle: 'Voice AI & School Safety Mode',
    hiTitle: 'वॉइस AI और स्कूल सुरक्षा मोड',
    enDesc:
      'Hindi/English voice assistant and institutional dashboards for school assemblies and parent notices.',
    hiDesc: 'हिंदी/अंग्रेज़ी वॉइस सहायक और विद्यालयों के लिए सभा व अभिभावक सलाह।',
    Icon: Mic,
  },
];

function StandardsBar({ isHindi }: { isHindi: boolean }): React.ReactElement {
  return (
    <section
      aria-label="Data sources and standards"
      className="border-y border-border-subtle bg-surface-primary py-6"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:px-6 md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-text-heading">
          <span className="text-text-muted">
            {isHindi ? 'संदर्भ और डेटा स्रोत:' : 'Powered by transparent references:'}
          </span>
          {[
            'Open-Meteo Air Quality API',
            'CPCB AQI Reference Breakpoints',
            'WHO 2021 Guidelines',
            'US EPA 2/3 CADR Rule',
          ].map((item) => (
            <span
              key={item}
              className="rounded-full border border-border-subtle bg-surface-elevated px-3 py-1"
            >
              {item}
            </span>
          ))}
        </div>
        <p className="text-[11px] text-text-muted">
          {isHindi
            ? 'स्वतंत्र पहल — किसी सरकारी एजेंसी से संबद्ध या अनुमोदित नहीं।'
            : 'Independent platform — not endorsed by or affiliated with any government agency.'}
        </p>
      </div>
    </section>
  );
}

function HowItWorksBand({ isHindi }: { isHindi: boolean }): React.ReactElement {
  return (
    <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-teal">
          {isHindi ? 'कैसे काम करता है' : 'How It Works'}
        </p>
        <h2 className="font-heading text-2xl font-extrabold text-text-heading sm:text-3xl">
          {isHindi
            ? 'डेटा से स्पष्ट पारिवारिक कार्रवाई तक चार सरल कदम'
            : 'Four calm steps from raw readings to practical family action'}
        </h2>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {HOW_IT_WORKS_STEPS.map(({ step, enTitle, hiTitle, enDesc, hiDesc, Icon }) => (
          <Card key={step} surface="primary" className="h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-control bg-surface-mint text-teal">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-heading tabular-nums text-sm font-bold text-text-muted">
                  {step}
                </span>
              </div>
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
    </section>
  );
}

function ProductPreviewBand({ isHindi }: { isHindi: boolean }): React.ReactElement {
  return (
    <section id="product" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="rounded-panel border border-border-subtle bg-surface-primary p-6 shadow-card sm:p-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <Badge variant="info">
              {isHindi
                ? 'उदाहरण पूर्वावलोकन (लाइव डेटा नहीं)'
                : 'Illustrative Preview (Sample values, not live readings)'}
            </Badge>
            <h2 className="font-heading text-2xl font-extrabold text-text-heading sm:text-3xl">
              {isHindi
                ? 'हर सुझाव के पीछे स्पष्ट कारण और डेटा'
                : 'Every guidance card explains why, when, and its limitations'}
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              {isHindi
                ? 'आरोग्यएयर हाइब्रिड इंटेलिजेंस का उपयोग करता है।'
                : 'AarogyaAir pairs deterministic CPCB/EPA/WHO logic with constrained GenAI phrasing — preventing fabricated numbers or medical overreach.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/app/indoor"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-control border border-border-default bg-surface-mint px-4 py-2 text-sm font-semibold text-text-heading hover:bg-mint-fresh"
              >
                <span>{isHindi ? 'इनडोर कोच देखें' : 'Try Indoor Coach'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/app/community"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-control border border-border-default bg-surface-primary px-4 py-2 text-sm font-semibold text-text-heading hover:bg-surface-elevated"
              >
                <span>{isHindi ? 'समुदाय सलाह देखें' : 'Try Community Builder'}</span>
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="rounded-card border border-sage/60 bg-surface-mint p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-teal">
                {isHindi ? 'इनडोर CADR सैंपल' : 'Indoor Air Sizing Preview'}
              </p>
              <p className="mt-2 font-heading text-2xl font-extrabold text-text-heading">
                100 CFM min.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                {isHindi
                  ? '150 sq ft कमरे के लिए EPA 2/3 नियम द्वारा गणना।'
                  : 'Calculated using US EPA 2/3 smoke CADR rule for a 150 sq ft sealed room.'}
              </p>
            </div>
            <div className="rounded-card border border-border-subtle bg-surface-sky p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-info">
                {isHindi ? 'कम उत्सर्जन सैंपल' : 'Low-Emission Shift Preview'}
              </p>
              <p className="mt-2 font-heading text-2xl font-extrabold text-text-heading">
                Approx. 0.91 kg CO₂e
              </p>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                {isHindi
                  ? 'गंभीर धुंध में सुरक्षित सार्वजनिक परिवहन का सुझाव।'
                  : 'Recommends covered public transit over solo car — and blocks walking/cycling when AQI >= 201.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustAndStepsSection({
  lang,
}: {
  lang: 'en' | 'hi';
}): React.ReactElement {
  const isHindi = lang === 'hi';
  return (
    <>
      <StandardsBar isHindi={isHindi} />
      <HowItWorksBand isHindi={isHindi} />
      <section
        id="features"
        className="border-y border-border-subtle bg-surface-mint/35 py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-teal">
              {isHindi ? 'मंच की क्षमताएँ' : 'Platform Capabilities'}
            </p>
            <h2 className="font-heading text-2xl font-extrabold text-text-heading sm:text-3xl">
              {isHindi
                ? 'सक्रिय सुरक्षा उपकरण और 2.1 मॉड्यूल'
                : 'Actionable tools designed for everyday air decisions'}
            </h2>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURE_MODULES.map((feat) => {
              const Icon = feat.Icon;
              return (
                <Card
                  key={feat.enTitle}
                  surface="primary"
                  className="flex flex-col justify-between"
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-control bg-surface-mint text-teal">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <Badge variant="safe">{isHindi ? 'उपलब्ध' : 'Available now'}</Badge>
                    </div>
                    <CardTitle className="pt-2 text-base">
                      {isHindi ? feat.hiTitle : feat.enTitle}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-text-secondary">
                      {isHindi ? feat.hiDesc : feat.enDesc}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
      <ProductPreviewBand isHindi={isHindi} />
    </>
  );
}
