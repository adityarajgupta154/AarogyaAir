import * as React from 'react';
import { Leaf } from 'lucide-react';

export interface HeroContentProps {
  lang: 'en' | 'hi';
}

export function HeroContent({ lang }: HeroContentProps): React.ReactElement {
  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Category pill badge */}
      <div className="inline-flex items-center gap-2 rounded-full border border-[#BFE2D3] bg-[#DEF2E8]/90 px-3.5 py-1.5 shadow-sm">
        <Leaf className="h-3.5 w-3.5 fill-[#1F8856] text-[#1F8856]" aria-hidden="true" />
        <span className="text-[13px] font-semibold tracking-[-0.01em] text-[#174E47] sm:text-[13.5px]">
          {lang === 'hi'
            ? 'भारत-केंद्रित पर्यावरणीय बुद्धिमत्ता'
            : 'India-Focused Environmental Intelligence'}
        </span>
      </div>

      {/* Main Hero Display Heading */}
      <div className="relative">
        <h1
          aria-label={
            lang === 'hi'
              ? 'समझदारी से साँस लें। बेहतर जीवन जिएँ।'
              : 'Breathe Smarter. Live Better.'
          }
          className="font-heading text-[42px] font-extrabold leading-[1.04] tracking-[-0.03em] sm:text-[56px] xl:text-[72px]"
        >
          <span className="block text-[#104A44]">
            {lang === 'hi' ? 'समझदारी से साँस लें।' : 'Breathe Smarter.'}
          </span>
          <span className="mt-1 block bg-gradient-to-r from-[#218D54] via-[#34A85B] to-[#56BD68] bg-clip-text text-transparent">
            {lang === 'hi' ? 'बेहतर जीवन जिएँ।' : 'Live Better.'}
          </span>
        </h1>

        {/* Signature subtle curved emerald brush underline from reference */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 18"
          fill="none"
          className="mt-1 h-3 w-[230px] sm:w-[300px] xl:w-[345px]"
        >
          <defs>
            <linearGradient id="heroCurveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1E8B52" />
              <stop offset="65%" stopColor="#46B362" />
              <stop offset="100%" stopColor="#5EC473" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M2 12 C 105 3, 228 3, 354 11"
            stroke="url(#heroCurveGrad)"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Supporting copy matching reference line wrap and spacing */}
      <p className="max-w-[468px] text-[16.5px] font-normal leading-[1.52] text-[#2B3E44] sm:text-[18.5px]">
        {lang === 'hi'
          ? 'अपने आसपास की हवा को जानें। व्यक्तिगत सुझाव पाएँ और अपने व अपने परिवार के लिए आत्मविश्वास से सही निर्णय लें।'
          : 'Know the air around you. Get personalized recommendations and make confident decisions for you and your family.'}
      </p>
    </div>
  );
}
