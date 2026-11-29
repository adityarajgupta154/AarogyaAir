import * as React from 'react';
import { Button, Modal, Select } from '@/components/ui';
import type {
  AgeGroup,
  HealthSensitivity,
  OutdoorExposure,
  PreferredLanguage,
} from '@/types';

const SENSITIVITY_OPTIONS: Array<{ value: HealthSensitivity; en: string; hi: string }> = [
  { value: 'asthma', en: 'Asthma', hi: 'अस्थमा' },
  { value: 'copd', en: 'COPD', hi: 'COPD' },
  { value: 'heart_condition', en: 'Heart condition', hi: 'हृदय रोग' },
  { value: 'pregnancy', en: 'Pregnancy', hi: 'गर्भावस्था' },
  { value: 'allergies', en: 'Allergies', hi: 'एलर्जी' },
  { value: 'none', en: 'None', hi: 'कोई नहीं' },
];

export interface MemberModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingMemberId: string | null;
  draftAge: AgeGroup;
  draftExposure: OutdoorExposure;
  draftSensitivities: HealthSensitivity[];
  onAgeChange: (v: AgeGroup) => void;
  onExposureChange: (v: OutdoorExposure) => void;
  onToggleSensitivity: (v: HealthSensitivity) => void;
  onSave: () => void;
  lang: PreferredLanguage;
}

export function MemberModal({
  open,
  onOpenChange,
  editingMemberId,
  draftAge,
  draftExposure,
  draftSensitivities,
  onAgeChange,
  onExposureChange,
  onToggleSensitivity,
  onSave,
  lang,
}: MemberModalProps): React.ReactElement {
  const isHindi = lang === 'hi';
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={
        editingMemberId
          ? isHindi
            ? 'सदस्य संपादित करें'
            : 'Edit household member'
          : isHindi
            ? 'नया सदस्य जोड़ें'
            : 'Add household member'
      }
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {isHindi ? 'रद्द करें' : 'Cancel'}
          </Button>
          <Button variant="primary" onClick={onSave}>
            {isHindi ? 'जोड़ें / सहेजें' : 'Save member'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Select
          label={isHindi ? 'आयु वर्ग' : 'Age group'}
          value={draftAge}
          onValueChange={(v) => onAgeChange(v as AgeGroup)}
          options={[
            { value: 'child', label: isHindi ? 'बच्चा' : 'Child' },
            { value: 'adult', label: isHindi ? 'वयस्क' : 'Adult' },
            { value: 'older_adult', label: isHindi ? 'वरिष्ठ नागरिक' : 'Older adult' },
          ]}
        />
        <Select
          label={isHindi ? 'बाहरी संपर्क स्तर' : 'Daily outdoor exposure'}
          value={draftExposure}
          onValueChange={(v) => onExposureChange(v as OutdoorExposure)}
          options={[
            { value: 'low', label: isHindi ? 'कम (अधिकतर अंदर)' : 'Low (mostly indoors)' },
            {
              value: 'medium',
              label: isHindi ? 'मध्यम (आना-जाना)' : 'Medium (commute / errands)',
            },
            {
              value: 'high',
              label: isHindi ? 'अधिक (बाहरी काम/खेल)' : 'High (outdoor work / play)',
            },
          ]}
        />
        <div>
          <p className="mb-2 text-sm font-medium text-text-primary">
            {isHindi ? 'संवेदनशीलता श्रेणियाँ' : 'Sensitivity categories'}
          </p>
          <div className="flex flex-wrap gap-2">
            {SENSITIVITY_OPTIONS.map((opt) => {
              const active = draftSensitivities.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleSensitivity(opt.value)}
                  className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-teal bg-surface-mint text-text-heading'
                      : 'border-border-default bg-surface-primary text-text-secondary hover:border-border-strong'
                  }`}
                >
                  {opt[lang]}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}
