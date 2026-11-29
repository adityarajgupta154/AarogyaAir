import * as React from 'react';
import { ArrowLeft, Leaf, ShieldCheck, ShieldPlus, Users, Wind } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useProfile } from '@/context/ProfileContext';
import { useRouteMetadata } from '@/hooks/useRouteMetadata';

const SPLIT_COPY = {
  en: {
    backHome: 'Back to home',
    badge: 'Your Health, Our Priority',
    headingPrefix: 'Welcome Back to',
    headingBrand: 'AarogyaAir',
    subtitle:
      'Sign in to access your personalized air quality insights and protection plans.',
    benefits: [
      { id: 'decisions', line1: 'Smarter', line2: 'Decisions', icon: 'leaf' as const },
      { id: 'family', line1: 'Healthier', line2: 'Family', icon: 'shield' as const },
      { id: 'tomorrow', line1: 'Cleaner', line2: 'Tomorrow', icon: 'users' as const },
    ],
    privacy: 'Privacy-first: No clinical records or exact street addresses required.',
  },
  hi: {
    backHome: 'मुख्य पृष्ठ',
    badge: 'आपका स्वास्थ्य, हमारी प्राथमिकता',
    headingPrefix: 'वापसी पर स्वागत है',
    headingBrand: 'आरोग्यएयर',
    subtitle: 'अपनी व्यक्तिगत वायु गुणवत्ता जानकारी और सुरक्षा योजनाओं तक पहुँचने के लिए साइन इन करें।',
    benefits: [
      { id: 'decisions', line1: 'समझदार', line2: 'निर्णय', icon: 'leaf' as const },
      { id: 'family', line1: 'स्वस्थ', line2: 'परिवार', icon: 'shield' as const },
      { id: 'tomorrow', line1: 'स्वच्छ', line2: 'भविष्य', icon: 'users' as const },
    ],
    privacy: 'गोपनीयता-प्रथम: व्यक्तिगत चिकित्सा रिकॉर्ड या सटीक पते की आवश्यकता नहीं है।',
  },
};

function BenefitIcon({
  kind,
}: {
  kind: 'leaf' | 'shield' | 'users';
}): React.ReactElement {
  if (kind === 'leaf')
    return <Leaf className="h-5 w-5 text-[#14804A]" aria-hidden="true" />;
  if (kind === 'shield') {
    return <ShieldPlus className="h-5 w-5 text-[#126B53]" aria-hidden="true" />;
  }
  return <Users className="h-5 w-5 text-[#124E49]" aria-hidden="true" />;
}

function SignInBackdrop(): React.ReactElement {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-br from-[#F7FBF9] via-[#E8F5FA] to-[#CFE9F6]"
    >
      <img
        src="/images/signin-skyline-bg.webp"
        alt=""
        width={1376}
        height={768}
        decoding="async"
        fetchPriority="high"
        className="h-full w-full object-cover object-[58%_60%] opacity-95"
      />
      {/* Gentle left-side white luminance fade so welcome typography stays razor-sharp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(95deg, rgba(250,253,252,0.92) 0%, rgba(245,251,250,0.78) 38%, rgba(242,249,252,0.22) 62%, rgba(242,249,252,0.06) 100%)',
        }}
      />
      {/* Top bar subtle mist */}
      <div
        className="absolute inset-x-0 top-0 h-24"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.35) 65%, rgba(255,255,255,0) 100%)',
        }}
      />
      {/* Bottom curved wave transition for privacy-first footer */}
      <div
        className="absolute inset-x-0 bottom-0 h-24"
        style={{
          background:
            'linear-gradient(180deg, rgba(244,250,247,0) 0%, rgba(244,250,247,0.88) 62%, #F3FAF6 100%)',
        }}
      />
    </div>
  );
}

function BrandWordmark(): React.ReactElement {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E1F1E9] text-[#126B53] shadow-xs">
        <Wind className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="font-heading text-xl font-extrabold tracking-tight text-[#124E49]">
        AarogyaAir
      </span>
    </Link>
  );
}

/**
 * Full-viewport split-screen Sign In shell matching the AarogyaAir reference
 * design (`1648x928` desktop target, responsive across tablet and mobile).
 */
export function SignInSplitLayout({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  useRouteMetadata();
  const { lang } = useProfile();
  const c = SPLIT_COPY[lang];

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-[#F3FAF6]">
      <SignInBackdrop />

      <a
        href="#signin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-teal focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {lang === 'hi' ? 'मुख्य सामग्री पर जाएँ' : 'Skip to main content'}
      </a>

      {/* Top Navigation Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-6 sm:gap-10">
          <BrandWordmark />
          <Link
            to="/"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-control px-2 text-sm font-medium text-[#24343A] transition-colors hover:text-[#126B53]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{c.backHome}</span>
          </Link>
        </div>

        <div className="hidden sm:block">
          <BrandWordmark />
        </div>
      </header>

      {/* Split Main Workspace */}
      <main
        id="signin-main"
        className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-10 px-5 py-6 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12 lg:py-8"
      >
        {/* Left Hero Welcome Column */}
        <section className="space-y-6 lg:col-span-6 lg:pr-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#BFE2CF] bg-[#DFF1E6]/95 px-3.5 py-1.5 text-xs font-semibold text-[#124E49] shadow-2xs">
            <ShieldCheck className="h-4 w-4 text-[#14804A]" aria-hidden="true" />
            <span>{c.badge}</span>
          </span>

          <div className="space-y-2">
            <h1 className="font-heading text-4xl font-extrabold leading-[1.08] tracking-tight text-[#124E49] outline-none focus:outline-none sm:text-5xl xl:text-[3.75rem]">
              <span className="block">{c.headingPrefix}</span>
              <span className="relative mt-1 inline-block text-[#14804A]">
                {c.headingBrand}
                <svg
                  viewBox="0 0 280 14"
                  fill="none"
                  aria-hidden="true"
                  className="mt-0.5 h-3 w-full max-w-[260px]"
                >
                  <path
                    d="M3 9.5C72 3.2 184 2.2 277 8.5"
                    stroke="#14804A"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
          </div>

          <p className="max-w-lg text-base leading-relaxed text-[#3B5258] sm:text-lg">
            {c.subtitle}
          </p>

          {/* Three Benefit Highlights */}
          <div className="grid max-w-lg grid-cols-3 divide-x divide-[#C4D8D1] pt-2">
            {c.benefits.map((item) => (
              <div
                key={item.id}
                className="flex flex-col items-center gap-2.5 px-2 text-center first:pl-0 last:pr-0"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white bg-[#EAF5EE]/95 shadow-sm">
                  <BenefitIcon kind={item.icon} />
                </span>
                <p className="text-xs font-semibold leading-snug text-[#124E49] sm:text-sm">
                  <span className="block">{item.line1}</span>
                  <span className="block">{item.line2}</span>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Right Authentication Card Column */}
        <section className="flex justify-center lg:col-span-6 lg:justify-end">
          {children}
        </section>
      </main>

      {/* Bottom Privacy Footer */}
      <footer className="relative z-10 border-t border-white/60 bg-[#F3FAF6]/85 px-4 py-4 backdrop-blur-[2px]">
        <p className="mx-auto flex max-w-2xl items-center justify-center gap-2 text-center text-xs font-medium text-[#495C61]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#14804A]" aria-hidden="true" />
          <span>{c.privacy}</span>
        </p>
      </footer>
    </div>
  );
}
