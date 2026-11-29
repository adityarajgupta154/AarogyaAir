import * as React from 'react';
import { GraduationCap, Lock, Plus } from 'lucide-react';
import { Button, EmptyState, Select } from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import { CreateInstitutionCard } from '@/features/school/CreateInstitutionCard';
import { InstitutionDashboardSection } from '@/features/school/InstitutionDashboardSection';
import { useSchoolMode } from '@/features/school/useSchoolMode';
import type { PreferredLanguage } from '@/types';

const SCHOOL_COPY: Record<
  PreferredLanguage,
  {
    title: string;
    subtitle: string;
    addBtn: string;
    privacy: string;
    selectLabel: string;
    emptyTitle: string;
    emptyDesc: string;
  }
> = {
  en: {
    title: 'School & Institutional Protection',
    subtitle:
      'Coordinate outdoor sports, morning assembly timing, classroom ventilation, and privacy-safe parent notices.',
    addBtn: 'Register School / Institution',
    privacy:
      'Institutional Privacy: Student medical records are never collected, and personal family profiles are strictly isolated per institution.',
    selectLabel: 'Active institution',
    emptyTitle: 'No schools or institutions created yet',
    emptyDesc:
      'Register a school or educational institution to view site air-quality guidance and issue verified parent advisories.',
  },
  hi: {
    title: 'स्कूल और संस्थान सुरक्षा मोड',
    subtitle:
      'विद्यालयों के लिए खेल, प्रार्थना सभा, कक्षा वेंटिलेशन मार्गदर्शन और अभिभावक सूचनाएँ प्रबंधित करें।',
    addBtn: 'संस्थान बनाएँ',
    privacy:
      'संस्थागत गोपनीयता नियम: कोई छात्र मेडिकल डेटा एकत्र नहीं किया जाता और परिवार प्रोफ़ाइल संस्थानों से पूरी तरह अलग रहते हैं।',
    selectLabel: 'सक्रिय संस्थान चुनें',
    emptyTitle: 'कोई विद्यालय या संस्थान पंजीकृत नहीं है',
    emptyDesc: 'बाहरी खेल मार्गदर्शन, सभा निर्णय और अभिभावक सूचनाएँ शुरू करने के लिए संस्थान जोड़ें।',
  },
};

export default function SchoolModePage(): React.ReactElement {
  const { lang } = useProfile();
  const school = useSchoolMode();
  const c = SCHOOL_COPY[lang];
  const activeSelection =
    school.selectedId ?? school.institutions[0]?.institution.id ?? '';

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-heading text-2xl font-extrabold text-text-heading sm:text-3xl">
            {c.title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
            {c.subtitle}
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => school.setShowCreateForm((v) => !v)}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{c.addBtn}</span>
        </Button>
      </header>

      <div className="flex items-start gap-2.5 rounded-card border border-sage bg-surface-mint px-4 py-3 text-xs text-text-heading">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
        <span>{c.privacy}</span>
      </div>

      {school.showCreateForm && <CreateInstitutionCard lang={lang} school={school} />}

      {school.institutions.length > 0 && activeSelection && (
        <div className="max-w-sm">
          <Select
            label={c.selectLabel}
            value={activeSelection}
            onValueChange={school.setSelectedId}
            options={school.institutions.map((item) => ({
              value: item.institution.id,
              label: `${item.institution.name} (${item.callerRole})`,
            }))}
          />
        </div>
      )}

      {!school.dashboard && school.institutions.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-6 w-6" />}
          title={c.emptyTitle}
          description={c.emptyDesc}
          actionLabel={c.addBtn}
          onAction={() => school.setShowCreateForm(true)}
        />
      ) : (
        school.dashboard && (
          <InstitutionDashboardSection
            lang={lang}
            dashboard={school.dashboard}
            school={school}
          />
        )
      )}
    </div>
  );
}
