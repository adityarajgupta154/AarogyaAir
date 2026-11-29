import * as React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PreferredLanguage } from '@/types';
import { Toggle } from '@/components/ui/Toggle';

export interface IndoorSourceChecklistProps {
  lang?: PreferredLanguage;
  className?: string;
}

interface ChecklistItem {
  id: string;
  labelEn: string;
  labelHi: string;
  descEn: string;
  descHi: string;
}

const SOURCE_ITEMS: ChecklistItem[] = [
  {
    id: 'no-smoking',
    labelEn: 'No indoor smoking',
    labelHi: 'घर के अंदर धूम्रपान नहीं',
    descEn: 'Tobacco smoke sharply spikes indoor PM2.5 even with a purifier.',
    descHi: 'प्यूरीफ़ायर होने पर भी तंबाकू का धुआँ इनडोर PM2.5 तेजी से बढ़ाता है।',
  },
  {
    id: 'no-incense',
    labelEn: 'Avoid incense and candles',
    labelHi: 'अगरबत्ती, धूप और मोमबत्ती से बचें',
    descEn: 'Skip agarbatti, dhoop, and scented candles during Poor+ smog days.',
    descHi: 'खराब हवा वाले दिनों में अगरबत्ती, धूप और मोमबत्ती न जलाएँ।',
  },
  {
    id: 'kitchen-hood',
    labelEn: 'Use kitchen exhaust or chimney',
    labelHi: 'रसोई का एग्जॉस्ट फैन या चिमनी चलाएँ',
    descEn: 'Vent cooking fumes directly outdoors while frying or using gas stoves.',
    descHi: 'खाना पकाते समय धुएँ को बाहर निकालने के लिए चिमनी या एग्जॉस्ट चालू रखें।',
  },
  {
    id: 'no-waste-burning',
    labelEn: 'Avoid burning waste indoors or outdoors',
    labelHi: 'घर के अंदर या बाहर कचरा न जलाएँ',
    descEn: 'Never burn leaves, paper, or trash for warmth.',
    descHi: 'गर्मी के लिए सूखे पत्ते, कागज़ या कचरा कभी न जलाएँ।',
  },
  {
    id: 'no-ozone',
    labelEn: 'No ozone-generating air cleaners',
    labelHi: 'ओज़ोन उत्पन्न करने वाले एयर क्लीनर से बचें',
    descEn:
      'Avoid ionizers or ozone purifiers; use certified mechanical HEPA filtration.',
    descHi: 'आयोनाइज़र या ओज़ोन डिवाइस से बचें; केवल HEPA फ़िल्ट्रेशन का उपयोग करें।',
  },
];

export function IndoorSourceChecklist({
  lang = 'en',
  className,
}: IndoorSourceChecklistProps): React.ReactElement {
  const [checked, setChecked] = React.useState<Record<string, boolean>>({});

  const completedCount = SOURCE_ITEMS.filter((item) => checked[item.id]).length;

  return (
    <section
      aria-label={
        lang === 'hi' ? 'इनडोर प्रदूषण स्रोत चेकलिस्ट' : 'Indoor particle source checklist'
      }
      className={cn(
        'space-y-4 rounded-card border border-border-subtle bg-surface-primary p-5 shadow-card',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-text-primary">
          {lang === 'hi' ? 'इनडोर कण स्रोत कम करें' : 'Reduce indoor particle sources'}
        </h3>
        <span className="inline-flex items-center gap-1.5 tabular-nums text-xs font-semibold text-teal">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          {completedCount}/{SOURCE_ITEMS.length}
        </span>
      </div>

      <ul className="divide-y divide-border-subtle">
        {SOURCE_ITEMS.map((item) => (
          <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
            <Toggle
              label={lang === 'hi' ? item.labelHi : item.labelEn}
              description={lang === 'hi' ? item.descHi : item.descEn}
              checked={Boolean(checked[item.id])}
              onCheckedChange={(next) =>
                setChecked((prev) => ({ ...prev, [item.id]: next }))
              }
            />
          </li>
        ))}
      </ul>

      <p className="flex items-start gap-2 rounded-control border border-amber/35 bg-amber-surface p-3 text-xs text-text-secondary">
        <AlertTriangle
          className="mt-0.5 h-4 w-4 shrink-0 text-amber"
          aria-hidden="true"
        />
        <span>
          {lang === 'hi'
            ? 'चेतावनी: कोई भी घरेलू तरीका 100% प्रदूषण नहीं हटाता और असुरक्षित बिजली के बदलाव कभी न करें।'
            : 'Note: Source reduction lowers exposure but does not remove all outdoor particulates. Never attempt unsafe DIY electrical modifications.'}
        </span>
      </p>
    </section>
  );
}
