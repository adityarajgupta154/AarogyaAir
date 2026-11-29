import * as React from 'react';
import { Leaf, Users } from 'lucide-react';

export interface FeatureStripProps {
  lang: 'en' | 'hi';
}

function LungsAirIcon(): React.ReactElement {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className="h-6 w-6 text-[#14655C]"
      aria-hidden="true"
    >
      <circle
        cx="14"
        cy="14"
        r="11.5"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.5"
      />
      <path
        d="M14 7v6.2M14 10.5c-1.8 0-3.2 1.2-3.8 2.9-.7 2-1.1 4.1-.7 5.4.4 1.1 1.6 1.6 2.8 1.4.9-.2 1.7-.9 1.7-2V10.5Zm0 0c1.8 0 3.2 1.2 3.8 2.9.7 2 1.1 4.1.7 5.4-.4 1.1-1.6 1.6-2.8 1.4-.9-.2-1.7-.9-1.7-2V10.5Z"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FamilyShieldIcon(): React.ReactElement {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className="h-6 w-6 text-[#14655C]"
      aria-hidden="true"
    >
      <path
        d="M14 4.2 21.5 7.3v5.9c0 4.8-3.1 8.8-7.5 10.6-4.4-1.8-7.5-5.8-7.5-10.6V7.3L14 4.2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="11.5" cy="11.6" r="1.4" fill="currentColor" />
      <circle cx="16.5" cy="11.6" r="1.4" fill="currentColor" />
      <path
        d="M9.6 16.7c.4-1.5 1.3-2.3 1.9-2.3.7 0 1.4.8 1.8 2.3M14.7 16.7c.4-1.5 1.1-2.3 1.8-2.3.6 0 1.5.8 1.9 2.3"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface StripItem {
  id: string;
  enTitle: string;
  hiTitle: string;
  enDesc: string;
  hiDesc: string;
  icon: React.ReactNode;
}

const STRIP_ITEMS: StripItem[] = [
  {
    id: 'understand',
    enTitle: 'Understand your air',
    hiTitle: 'अपनी वायु समझें',
    enDesc: 'Get real-time AQI, pollutants & forecasts.',
    hiDesc: 'रीयल-टाइम AQI, प्रदूषक और पूर्वानुमान देखें।',
    icon: <LungsAirIcon />,
  },
  {
    id: 'protect',
    enTitle: 'Protect your routine',
    hiTitle: 'अपनी दिनचर्या सुरक्षित रखें',
    enDesc: 'Personalized plans for your family.',
    hiDesc: 'आपके परिवार के लिए व्यक्तिगत सुरक्षा योजना।',
    icon: <FamilyShieldIcon />,
  },
  {
    id: 'cleaner',
    enTitle: 'Choose cleaner options',
    hiTitle: 'स्वच्छ विकल्प चुनें',
    enDesc: 'Low-emission travel & activities.',
    hiDesc: 'कम-उत्सर्जन यात्रा और सुरक्षित गतिविधियाँ।',
    icon: <Leaf className="h-5 w-5 fill-[#14655C] text-[#14655C]" aria-hidden="true" />,
  },
  {
    id: 'community',
    enTitle: 'Support your community',
    hiTitle: 'अपने समुदाय की मदद करें',
    enDesc: 'Share advisories & build a healthier city.',
    hiDesc: 'सलाह साझा करें और स्वस्थ शहर बनाएँ।',
    icon: <Users className="h-5 w-5 fill-[#14655C] text-[#14655C]" aria-hidden="true" />,
  },
];

export function FeatureStrip({ lang }: FeatureStripProps): React.ReactElement {
  return (
    <div className="mx-auto w-full max-w-[1552px] px-5 sm:px-8 lg:px-12">
      <div className="rounded-[22px] border border-white/95 bg-white/90 shadow-[0_18px_42px_-14px_rgba(18,78,73,0.16)] backdrop-blur-md">
        <div className="grid grid-cols-1 divide-y divide-[#DDE9E4] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-[#DDE9E4]">
          {STRIP_ITEMS.map((item, idx) => (
            <div
              key={item.id}
              className={`flex items-center gap-3.5 px-5 py-4 sm:px-6 sm:py-5 ${
                idx >= 2 ? 'sm:border-t sm:border-[#DDE9E4] lg:border-t-0' : ''
              } ${idx % 2 === 1 ? 'sm:border-l sm:border-[#DDE9E4] lg:border-l-0' : ''}`}
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#CDE6D9] bg-[#E5F4EC]">
                {item.icon}
              </span>
              <div className="min-w-0">
                <p className="font-heading text-[15.5px] font-bold leading-snug text-[#144742]">
                  {lang === 'hi' ? item.hiTitle : item.enTitle}
                </p>
                <p className="mt-0.5 text-[13px] leading-snug text-[#4E6367]">
                  {lang === 'hi' ? item.hiDesc : item.enDesc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
