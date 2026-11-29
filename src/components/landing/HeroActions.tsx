import * as React from 'react';
import { ArrowRight, Play, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface HeroActionsProps {
  lang: 'en' | 'hi';
  onWatchDemo: () => void;
}

export function HeroActions({ lang, onWatchDemo }: HeroActionsProps): React.ReactElement {
  return (
    <div className="space-y-4 pt-1">
      <div className="relative flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
        {/* Subtle mint burst rays outside the primary CTA matching reference */}
        <svg
          aria-hidden="true"
          viewBox="0 0 22 44"
          fill="none"
          className="pointer-events-none absolute -left-6 top-1/2 hidden h-10 w-5 -translate-y-1/2 text-[#44AE65] lg:block"
        >
          <path
            d="M16 10 L7 5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M14 22 L4 22"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M16 34 L7 39"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>

        <Link
          to="/app"
          className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full bg-[#115D54] px-7 py-3 text-[15.5px] font-semibold text-white shadow-[0_12px_26px_-8px_rgba(17,93,84,0.45)] transition-colors duration-fast hover:bg-[#0D4A43] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
        >
          <span>{lang === 'hi' ? 'आरोग्यएयर खोलें' : 'Explore AarogyaAir'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>

        <button
          type="button"
          onClick={onWatchDemo}
          className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-[#A9C4BD] bg-white/95 px-6 py-3 text-[15.5px] font-semibold text-[#164943] shadow-sm backdrop-blur-sm transition-colors duration-fast hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
        >
          <Play
            className="h-3.5 w-3.5 fill-[#14655C] text-[#14655C]"
            aria-hidden="true"
          />
          <span>{lang === 'hi' ? 'डेमो देखें' : 'Watch Demo'}</span>
        </button>
      </div>

      <p className="flex items-center gap-2 text-[13.5px] font-medium text-[#465C60]">
        <ShieldCheck
          className="h-4 w-4 shrink-0 fill-[#14655C] text-white"
          aria-hidden="true"
        />
        <span>
          {lang === 'hi'
            ? 'अतिथि डेमो उपलब्ध • किसी व्यक्तिगत मेडिकल रिकॉर्ड की आवश्यकता नहीं'
            : 'Guest demo available • No personal medical records required'}
        </span>
      </p>
    </div>
  );
}
