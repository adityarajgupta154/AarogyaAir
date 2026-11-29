import * as React from 'react';
import {
  Baby,
  Pencil,
  ShieldAlert,
  Trash2,
  User,
  UserCheck,
} from 'lucide-react';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type {
  AgeGroup,
  HealthSensitivity,
  HouseholdMember,
  OutdoorExposure,
  PreferredLanguage,
} from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export interface HouseholdMemberCardProps {
  member: HouseholdMember;
  label?: string;
  onEdit?: (member: HouseholdMember) => void;
  onRemove?: (id: string) => void;
  lang?: PreferredLanguage;
  className?: string;
}

const AGE_ICONS: Record<AgeGroup, React.ComponentType<{ className?: string }>> = {
  child: Baby,
  adult: User,
  older_adult: UserCheck,
};

const SENSITIVITY_LABELS: Record<
  HealthSensitivity,
  { en: string; hi: string }
> = {
  asthma: { en: 'Asthma', hi: 'अस्थमा' },
  copd: { en: 'COPD', hi: 'COPD' },
  heart_condition: { en: 'Heart condition', hi: 'हृदय रोग' },
  pregnancy: { en: 'Pregnancy', hi: 'गर्भावस्था' },
  allergies: { en: 'Allergies', hi: 'एलर्जी' },
  none: { en: 'No sensitivities', hi: 'कोई संवेदनशीलता नहीं' },
};

const EXPOSURE_LABELS: Record<OutdoorExposure, { en: string; hi: string }> = {
  low: { en: 'Low', hi: 'कम' },
  medium: { en: 'Medium', hi: 'मध्यम' },
  high: { en: 'High', hi: 'अधिक' },
};

export function HouseholdMemberCard({
  member,
  label,
  onEdit,
  onRemove,
  lang = 'en',
  className,
}: HouseholdMemberCardProps): React.ReactElement {
  const AgeIcon = AGE_ICONS[member.ageGroup];
  const ageLabel = t(`member.${member.ageGroup}`, lang);
  const displayName = label ? `${label} (${ageLabel})` : ageLabel;

  return (
    <article
      aria-label={displayName}
      className={cn(
        'flex flex-col justify-between gap-3 rounded-card border border-border-subtle bg-surface-secondary p-4',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-border-default bg-surface-primary text-teal"
            aria-hidden="true"
          >
            <AgeIcon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-text-primary">{displayName}</h3>
            <p className="text-xs text-text-muted">
              {t('member.exposure', lang)}:{' '}
              <span className="font-medium text-text-secondary">
                {EXPOSURE_LABELS[member.outdoorExposure][lang]}
              </span>
            </p>
          </div>
        </div>

        {(onEdit || onRemove) && (
          <div className="flex items-center gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`${t('member.edit', lang)}: ${displayName}`}
                onClick={() => onEdit(member)}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
            {onRemove && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`${t('member.remove', lang)}: ${displayName}`}
                onClick={() => onRemove(member.id)}
              >
                <Trash2 className="h-4 w-4 text-severe" aria-hidden="true" />
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {member.sensitivity.map((item) => {
          const isHighRisk = item !== 'none';
          return (
            <Badge
              key={item}
              variant={isHighRisk ? 'warning' : 'neutral'}
              icon={
                isHighRisk ? (
                  <ShieldAlert className="h-3 w-3" />
                ) : undefined
              }
            >
              {SENSITIVITY_LABELS[item][lang]}
            </Badge>
          );
        })}
      </div>
    </article>
  );
}
