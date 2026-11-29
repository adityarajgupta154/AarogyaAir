import * as React from 'react';

/**
 * Full-bleed sunlit sky-to-white atmospheric backdrop matching the AarogyaAir
 * homepage reference. On desktop viewports (`lg:`), blends the clean scenic
 * family/skyline asset seamlessly without hard borders while keeping the left
 * copy zone bright for effortless readability.
 */
export function HeroBackground(): React.ReactElement {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-br from-[#FFFFFF] via-[#F2F9FC] to-[#D8EEF9]"
    >
      {/* Desktop full-bleed scenic photo composition */}
      <img
        src="/images/hero-family-scene.webp"
        alt=""
        width={1376}
        height={768}
        decoding="async"
        fetchPriority="high"
        className="hidden h-full w-full object-cover object-[56%_22%] lg:block"
      />

      {/* Left-edge soft luminance gradient so text remains razor-sharp on all desktop widths */}
      <div
        className="hidden lg:block lg:absolute lg:inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,255,255,0.92) 0%, rgba(250,253,252,0.78) 28%, rgba(244,250,248,0.22) 44%, rgba(255,255,255,0) 56%)',
        }}
      />

      {/* Subtle top-edge brightening for navbar legibility */}
      <div
        className="absolute inset-x-0 top-0 h-28"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.18) 65%, rgba(255,255,255,0) 100%)',
        }}
      />

      {/* Gentle bottom green atmospheric ground transition into #F7FAF8 below-the-fold sections */}
      <div
        className="absolute inset-x-0 bottom-0 h-20"
        style={{
          background:
            'linear-gradient(180deg, rgba(247,250,248,0) 0%, rgba(247,250,248,0.78) 82%, #F7FAF8 100%)',
        }}
      />
    </div>
  );
}
