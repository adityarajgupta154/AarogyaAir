import * as React from 'react';
import { Building2 } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
} from '@/components/ui';
import type { InstitutionType, PreferredLanguage } from '@/types';
import type { SchoolModeState } from './useSchoolMode';

interface Props {
  lang: PreferredLanguage;
  school: SchoolModeState;
}

/** Form card to register a new school or educational institution. */
export function CreateInstitutionCard({ lang, school }: Props): React.ReactElement {
  return (
    <Card surface="primary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Building2 className="h-4 w-4 text-teal" aria-hidden="true" />
          <span>{lang === 'hi' ? 'नया संस्थान जोड़ें' : 'Create Institution Profile'}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            void school.handleCreate(e);
          }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <Input
            label={lang === 'hi' ? 'संस्थान का नाम' : 'Institution name'}
            placeholder="e.g., Pragati Public School"
            value={school.name}
            onChange={(e) => school.setName(e.target.value)}
            required
          />
          <Input
            label={lang === 'hi' ? 'सामान्य क्षेत्र / शहर' : 'General location'}
            value={school.locationLabel}
            onChange={(e) => school.setLocationLabel(e.target.value)}
            required
          />
          <Select
            label={lang === 'hi' ? 'संस्थान प्रकार' : 'Institution type'}
            value={school.instType}
            onValueChange={(v) => school.setInstType(v as InstitutionType)}
            options={[
              { value: 'primary_school', label: 'Primary School' },
              { value: 'secondary_school', label: 'Secondary / Senior School' },
              { value: 'college', label: 'College / University' },
              { value: 'coaching_center', label: 'Coaching Center' },
            ]}
          />
          <Input
            label={lang === 'hi' ? 'संचालन घंटे' : 'Operating hours'}
            value={school.operatingHours}
            onChange={(e) => school.setOperatingHours(e.target.value)}
            required
          />
          <div className="sm:col-span-2">
            <Input
              label={
                lang === 'hi'
                  ? 'अभिभावक संपर्क विवरण (वैकल्पिक)'
                  : 'Parent contact desk (optional)'
              }
              placeholder="e.g., office@school-example.edu or reception desk"
              value={school.contactInfo}
              onChange={(e) => school.setContactInfo(e.target.value)}
            />
          </div>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" variant="primary" size="md" isLoading={school.creating}>
              {lang === 'hi' ? 'संस्थान सहेजें' : 'Create Institution'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => school.setShowCreateForm(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
