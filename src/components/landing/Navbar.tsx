import * as React from 'react';
import { ArrowRight, ChevronDown, Languages, Menu, Wind, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export interface LandingNavbarProps {
  lang: 'en' | 'hi';
  onToggleLang: () => void;
}

const FEATURE_DROPDOWN_LINKS = [
  { to: '/app', en: 'Daily Protection Plan', hi: 'दैनिक सुरक्षा योजना' },
  { to: '/app/exposure', en: 'Exposure Intelligence', hi: 'संपर्क विश्लेषण' },
  { to: '/app/routes', en: 'Smart Route Planner', hi: 'स्मार्ट मार्ग योजना' },
  { to: '/app/alerts', en: 'Predictive Air Alerts', hi: 'पूर्वानुमान अलर्ट' },
  { to: '/app/simulator', en: 'What-If Simulator', hi: 'व्हाट-इफ सिम्युलेटर' },
  { to: '/app/voice', en: 'Voice AI Copilot', hi: 'वॉइस AI सहायक' },
  { to: '/app/school', en: 'School Safety Mode', hi: 'विद्यालय सुरक्षा मोड' },
  { to: '/app/indoor', en: 'Indoor Air Coach', hi: 'इनडोर वायु कोच' },
];

function FeaturesDropdown({ lang }: { lang: 'en' | 'hi' }): React.ReactElement {
  const [open, setOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node))
        setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-1 py-1 font-medium text-[#2A3F43] transition-colors hover:text-[#14655C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
      >
        <span>{lang === 'hi' ? 'विशेषताएँ' : 'Features'}</span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 text-[#536B6E] transition-transform duration-fast',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute left-0 top-full mt-2 w-64 rounded-card border border-border-subtle bg-white p-2 shadow-elevated"
        >
          <a
            href="#features"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block rounded-control px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#14655C] hover:bg-surface-mint"
          >
            {lang === 'hi' ? 'सभी मॉड्यूल देखें ↓' : 'All Platform Modules ↓'}
          </a>
          <div className="my-1 border-t border-border-subtle" />
          {FEATURE_DROPDOWN_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block rounded-control px-3 py-2 text-sm font-medium text-[#24343A] hover:bg-surface-mint hover:text-[#124E49]"
            >
              {lang === 'hi' ? item.hi : item.en}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function MobileLandingMenu({
  lang,
  onClose,
}: {
  lang: 'en' | 'hi';
  onClose: () => void;
}): React.ReactElement {
  return (
    <nav
      aria-label="Mobile landing menu"
      className="border-t border-border-subtle bg-white/95 px-5 py-4 shadow-elevated backdrop-blur-md lg:hidden"
    >
      <div className="flex flex-col space-y-1.5 text-sm font-medium text-[#24343A]">
        <a
          href="#top"
          onClick={onClose}
          className="rounded-control px-3 py-2 font-semibold text-[#135F57] hover:bg-surface-mint"
        >
          {lang === 'hi' ? 'होम' : 'Home'}
        </a>
        <a
          href="#product"
          onClick={onClose}
          className="rounded-control px-3 py-2 hover:bg-surface-mint"
        >
          {lang === 'hi' ? 'उत्पाद' : 'Product'}
        </a>
        <a
          href="#how-it-works"
          onClick={onClose}
          className="rounded-control px-3 py-2 hover:bg-surface-mint"
        >
          {lang === 'hi' ? 'यह कैसे काम करता है' : 'How It Works'}
        </a>
        <a
          href="#features"
          onClick={onClose}
          className="rounded-control px-3 py-2 hover:bg-surface-mint"
        >
          {lang === 'hi' ? 'विशेषताएँ' : 'Features'}
        </a>
        <a
          href="#audiences"
          onClick={onClose}
          className="rounded-control px-3 py-2 hover:bg-surface-mint"
        >
          {lang === 'hi' ? 'विद्यालयों के लिए' : 'For Schools'}
        </a>
        <a
          href="#trust"
          onClick={onClose}
          className="rounded-control px-3 py-2 hover:bg-surface-mint"
        >
          {lang === 'hi' ? 'हमारे बारे में' : 'About'}
        </a>
        <div className="flex flex-wrap gap-2 pt-3">
          <Link
            to="/login"
            onClick={onClose}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-[#D4E2DD] bg-white px-4 text-sm font-semibold text-[#1E3B3E]"
          >
            {lang === 'hi' ? 'साइन इन' : 'Sign In'}
          </Link>
          <Link
            to="/app"
            onClick={onClose}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#13635B] px-4 text-sm font-semibold text-white"
          >
            <span>{lang === 'hi' ? 'शुरू करें' : 'Get Started'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </nav>
  );
}

export function Navbar({ lang, onToggleLang }: LandingNavbarProps): React.ReactElement {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-colors duration-base ease-calm',
        scrolled
          ? 'border-b border-border-subtle/80 bg-white/95 shadow-[0_4px_20px_-8px_rgba(18,78,73,0.12)] backdrop-blur-md'
          : 'bg-gradient-to-b from-white/75 via-white/35 to-transparent',
      )}
    >
      <div className="mx-auto flex max-w-[1552px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-12 lg:py-4">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 rounded-control text-[#124E49] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          <span
            className="flex h-10 w-10 items-center justify-center rounded-[11px] border border-[#BBDAD0] bg-gradient-to-br from-[#F3FBF7] to-[#D9EFE5] text-[#14655C] shadow-sm"
            aria-hidden="true"
          >
            <Wind className="h-5 w-5" />
          </span>
          <span className="font-heading text-[21px] font-bold tracking-[-0.02em] text-[#174D47]">
            {lang === 'hi' ? 'आरोग्यएयर' : 'AarogyaAir'}
          </span>
        </Link>

        <nav
          aria-label="Landing navigation"
          className="hidden items-center gap-6 text-[14.5px] font-medium text-[#2A3F43] lg:flex xl:gap-8"
        >
          <a
            href="#top"
            className="relative py-1 font-semibold text-[#135F57] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[2px] after:rounded-full after:bg-[#14655C]"
          >
            {lang === 'hi' ? 'होम' : 'Home'}
          </a>
          <a href="#product" className="py-1 transition-colors hover:text-[#14655C]">
            {lang === 'hi' ? 'उत्पाद' : 'Product'}
          </a>
          <a href="#how-it-works" className="py-1 transition-colors hover:text-[#14655C]">
            {lang === 'hi' ? 'यह कैसे काम करता है' : 'How It Works'}
          </a>
          <FeaturesDropdown lang={lang} />
          <a href="#audiences" className="py-1 transition-colors hover:text-[#14655C]">
            {lang === 'hi' ? 'विद्यालयों के लिए' : 'For Schools'}
          </a>
          <a href="#trust" className="py-1 transition-colors hover:text-[#14655C]">
            {lang === 'hi' ? 'हमारे बारे में' : 'About'}
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D4E2DD] bg-white/90 px-3.5 py-1.5 text-[13.5px] font-medium text-[#213B3E] shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
          >
            <Languages className="h-3.5 w-3.5 text-[#14655C]" aria-hidden="true" />
            <span>{lang === 'en' ? 'हिं / EN' : 'EN / हिं'}</span>
            <span className="sr-only">
              {lang === 'en'
                ? ' Switch language to Hindi'
                : ' Switch language to English'}
            </span>
            <ChevronDown className="h-3 w-3 text-[#5D7478]" aria-hidden="true" />
          </button>

          <Link
            to="/login"
            className="hidden min-h-[40px] items-center justify-center rounded-full border border-[#D4E2DD] bg-white/90 px-5 py-1.5 text-[14px] font-medium text-[#1E3B3E] shadow-sm backdrop-blur-sm transition-colors hover:bg-white sm:inline-flex"
          >
            {lang === 'hi' ? 'साइन इन' : 'Sign In'}
          </Link>

          <Link
            to="/app"
            className="hidden min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#13635B] px-5 py-1.5 text-[14px] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(19,99,91,0.38)] transition-colors hover:bg-[#0E4E47] sm:inline-flex"
          >
            <span>{lang === 'hi' ? 'शुरू करें' : 'Get Started'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D4E2DD] bg-white/90 text-[#174D47] shadow-sm lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <MobileLandingMenu lang={lang} onClose={() => setMobileMenuOpen(false)} />
      )}
    </header>
  );
}
