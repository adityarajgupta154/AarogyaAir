import * as React from 'react';
import { FamilyVisual } from './FamilyVisual';
import { FeatureStrip } from './FeatureStrip';
import { HeroActions } from './HeroActions';
import { HeroBackground } from './HeroBackground';
import { HeroContent } from './HeroContent';

export interface HeroSectionProps {
  lang: 'en' | 'hi';
  onWatchDemo: () => void;
}

/**
 * Full-viewport reference-matched hero composition pairing sunlit atmospheric
 * photography of an Indian family with crisp left-side typography, action pills,
 * and the four-column rounded wellness feature strip at the bottom.
 */
export function HeroSection({ lang, onWatchDemo }: HeroSectionProps): React.ReactElement {
  return (
    <section
      aria-label="AarogyaAir overview"
      className="relative flex flex-col justify-between overflow-x-clip pt-20 pb-8 sm:pt-24 lg:min-h-[100svh] lg:pt-[84px] lg:pb-8"
    >
      <HeroBackground />

      {/* Center hero grid aligned vertically in the viewport between Navbar and FeatureStrip */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1552px] flex-1 items-center px-5 py-6 sm:px-8 lg:px-12 lg:py-8">
        <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <HeroContent lang={lang} />
            <HeroActions lang={lang} onWatchDemo={onWatchDemo} />
          </div>

          {/* Mobile & Tablet family composition renders cleanly below CTA with no text overlap */}
          <div className="lg:col-span-6">
            <FamilyVisual lang={lang} />
          </div>
        </div>
      </div>

      {/* Bottom four-item translucent feature strip */}
      <div className="relative z-10 mt-2 sm:mt-4 lg:mt-0">
        <FeatureStrip lang={lang} />
      </div>
    </section>
  );
}
