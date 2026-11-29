import * as React from 'react';
import { Megaphone, ShieldCheck, UserPlus } from 'lucide-react';
import { ShareActions } from '@/components/community/ShareActions';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from '@/components/ui';
import { AQI_CATEGORY_META } from '@/lib/aqiMeta';
import type {
  InstitutionDashboardData,
  InstitutionRole,
  PreferredLanguage,
} from '@/types';
import type { SchoolModeState } from './useSchoolMode';

function SchoolGuidanceGrid({
  lang,
  guidance,
}: {
  lang: PreferredLanguage;
  guidance: NonNullable<InstitutionDashboardData['activityGuidance']>;
}): React.ReactElement {
  return (
    <section
      aria-label="School activity guidance"
      className="grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      <Card surface="primary">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            {lang === 'hi' ? 'बाहरी खेल और पीटी' : 'Outdoor Sports & PT'}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-text-secondary">
          {guidance.outdoorSports}
        </CardContent>
      </Card>
      <Card surface="primary">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            {lang === 'hi' ? 'प्रार्थना सभा व कार्यक्रम' : 'Assembly & Outdoor Events'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1.5 text-sm text-text-secondary">
          <p>{guidance.assemblyGuidance}</p>
          <p className="text-xs font-medium text-teal">{guidance.outdoorEventTiming}</p>
        </CardContent>
      </Card>
      <Card surface="primary">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            {lang === 'hi' ? 'इनडोर विकल्प' : 'Indoor Activity Alternatives'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-1 pl-4 text-sm text-text-secondary">
            {guidance.indoorAlternatives.map((alt) => (
              <li key={alt}>{alt}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <Card surface="sky">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            {lang === 'hi' ? 'कक्षा वेंटिलेशन' : 'Classroom Ventilation Guidance'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-text-secondary">
          <p>{guidance.classroomVentilation}</p>
          <p className="text-xs text-text-muted">{guidance.disclaimer}</p>
        </CardContent>
      </Card>
    </section>
  );
}

function ParentAdvisorySection({
  lang,
  dashboard,
  school,
}: {
  lang: PreferredLanguage;
  dashboard: InstitutionDashboardData;
  school: SchoolModeState;
}): React.ReactElement {
  return (
    <Card surface="primary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Megaphone className="h-4 w-4 text-teal" aria-hidden="true" />
          <span>{lang === 'hi' ? 'अभिभावक सलाह जारी करें' : 'Issue Parent Advisory'}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {school.canPublish ? (
          <form
            onSubmit={(e) => {
              void school.handleIssueAdvisory(e);
            }}
            className="space-y-3"
          >
            <Input
              label={lang === 'hi' ? 'विशेष स्कूल टिप्पणी' : 'School timing / mask note'}
              placeholder="e.g., Morning assembly shifted to classrooms; recess indoors."
              value={school.advisoryNote}
              onChange={(e) => school.setAdvisoryNote(e.target.value)}
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={school.issuingAdvisory}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>
                {lang === 'hi' ? 'अभिभावक सूचना बनाएँ' : 'Generate & Publish Notice'}
              </span>
            </Button>
          </form>
        ) : (
          <p className="text-xs text-text-muted">
            View-only membership: coordinators, admins, or owners publish advisories.
          </p>
        )}
        {dashboard.advisories.length > 0 && (
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-text-heading">
              {lang === 'hi' ? 'सलाह इतिहास' : 'Advisory History'}
            </h3>
            {dashboard.advisories.map((adv) => (
              <div
                key={adv.id}
                className="space-y-3 rounded-card border border-border-subtle bg-surface-elevated p-4"
              >
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-text-primary">
                  {adv.advisoryText}
                </pre>
                <ShareActions
                  communityName={dashboard.institution.name}
                  advisoryText={adv.advisoryText}
                  lang={lang}
                />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AuthorizedUsersSection({
  lang,
  dashboard,
  school,
}: {
  lang: PreferredLanguage;
  dashboard: InstitutionDashboardData;
  school: SchoolModeState;
}): React.ReactElement {
  return (
    <Card surface="primary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <UserPlus className="h-4 w-4 text-teal" aria-hidden="true" />
          <span>{lang === 'hi' ? 'अधिकृत उपयोगकर्ता और भूमिकाएँ' : 'Authorized Users'}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2 text-xs">
          {dashboard.members.map((m) => (
            <li
              key={m.uid}
              className="flex items-center justify-between rounded-control border border-border-subtle bg-surface-elevated px-3 py-2"
            >
              <span className="font-semibold text-text-heading">{m.displayLabel}</span>
              <Badge variant={m.role === 'owner' ? 'safe' : 'info'}>{m.role}</Badge>
            </li>
          ))}
        </ul>
        {school.canManage && (
          <form
            onSubmit={(e) => {
              void school.handleAddMember(e);
            }}
            className="space-y-3 border-t border-border-subtle pt-3"
          >
            <Input
              label="Member UID / Staff ID"
              placeholder="e.g., uid_teacher_1"
              value={school.memberUid}
              onChange={(e) => school.setMemberUid(e.target.value)}
              required
            />
            <Input
              label="Staff role label"
              placeholder="e.g., Sports Coordinator"
              value={school.memberLabel}
              onChange={(e) => school.setMemberLabel(e.target.value)}
              required
            />
            <Select
              label="Role permission"
              value={school.memberRole}
              onValueChange={(v) => school.setMemberRole(v as InstitutionRole)}
              options={[
                { value: 'coordinator', label: 'Teacher / Coordinator' },
                { value: 'admin', label: 'Administrator' },
                { value: 'member', label: 'Authorized Member (View Only)' },
              ]}
            />
            <Button type="submit" variant="secondary" size="sm" className="w-full">
              Assign Member Role
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

interface Props {
  lang: PreferredLanguage;
  dashboard: InstitutionDashboardData;
  school: SchoolModeState;
}

/** Displays institutional AQ guidance, parent advisory publishing, and member RBAC management. */
export function InstitutionDashboardSection({
  lang,
  dashboard,
  school,
}: Props): React.ReactElement {
  const guidance = dashboard.activityGuidance;
  const statusVariant =
    guidance?.alertLevel === 'indoor_only'
      ? 'severe'
      : guidance?.alertLevel === 'restricted' || guidance?.alertLevel === 'caution'
        ? 'warning'
        : 'safe';

  return (
    <div className="space-y-6">
      <Card surface="mint" className="border-sage">
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-xl text-text-heading">
                {dashboard.institution.name}
              </CardTitle>
              <p className="text-xs text-text-secondary">
                {dashboard.institution.locationLabel} · Hours:{' '}
                {dashboard.institution.operatingHours}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="info">Role: {dashboard.callerRole}</Badge>
              {dashboard.airQuality && (
                <Badge
                  variant={
                    AQI_CATEGORY_META[dashboard.airQuality.current.aqiCategory]
                      .badgeVariant
                  }
                >
                  CPCB AQI {dashboard.airQuality.current.aqi} ·{' '}
                  {dashboard.airQuality.current.aqiCategory.replace('_', ' ')}
                </Badge>
              )}
              {guidance && (
                <Badge variant={statusVariant}>
                  Status: {guidance.alertLevel.replace('_', ' ')}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        {dashboard.airQuality && (
          <CardContent className="text-xs text-text-secondary">
            PM2.5: {dashboard.airQuality.current.pm25} µg/m³ · PM10:{' '}
            {dashboard.airQuality.current.pm10} µg/m³ · Source: Open-Meteo · Updated{' '}
            {new Date(dashboard.airQuality.freshness).toLocaleTimeString('en-IN', {
              hour: 'numeric',
              minute: '2-digit',
            })}
          </CardContent>
        )}
      </Card>
      {guidance && <SchoolGuidanceGrid lang={lang} guidance={guidance} />}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-7">
          <ParentAdvisorySection lang={lang} dashboard={dashboard} school={school} />
        </section>
        <section className="lg:col-span-5">
          <AuthorizedUsersSection lang={lang} dashboard={dashboard} school={school} />
        </section>
      </div>
    </div>
  );
}
