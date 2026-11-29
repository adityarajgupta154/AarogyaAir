import * as React from 'react';

export interface FamilyVisualProps {
  lang: 'en' | 'hi';
}

/**
 * Responsive family visual shown cleanly below the hero CTA on mobile/tablet
 * screens (`lg:hidden`), using feathered radial edge blending so there are zero
 * harsh rectangular image seams. On desktop (`lg:`), the full scenic image renders
 * seamlessly inside HeroBackground while keeping semantic alt visibility here.
 */
export function FamilyVisual({ lang }: FamilyVisualProps): React.ReactElement {
  const altText =
    lang === 'hi'
      ? 'हल्के नीले मास्क पहने भारतीय माता-पिता और बेटी आकाश की ओर देखते हुए, पृष्ठभूमि में भारतीय शहर और इंडिया गेट जैसा स्मारक'
      : 'South Asian father, mother, and young daughter wearing light-blue protective masks looking up toward the sky with an Indian city skyline and India Gate-inspired landmark behind them';

  return (
    <div className="relative mt-2 lg:hidden">
      <div
        className="relative mx-auto max-w-2xl overflow-hidden"
        style={{
          maskImage:
            'radial-gradient(ellipse 92% 88% at 52% 48%, #000 62%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 92% 88% at 52% 48%, #000 62%, transparent 100%)',
        }}
      >
        <img
          src="/images/hero-family-scene.webp"
          alt={altText}
          width={1376}
          height={768}
          decoding="async"
          fetchPriority="high"
          className="h-[310px] w-full object-cover object-[66%_22%] sm:h-[400px]"
        />
      </div>
    </div>
  );
}
