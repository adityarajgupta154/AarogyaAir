import * as React from 'react';
import { LowEmissionChoices } from '@/components/emissions/LowEmissionChoices';
import { useProfile } from '@/context/ProfileContext';
import { useAirQuality } from '@/hooks/useAirQuality';

export default function EmissionsPage(): React.ReactElement {
  const { profile, lang } = useProfile();
  const airQuery = useAirQuality(
    profile?.location.latitude,
    profile?.location.longitude,
  );

  const currentAqi = airQuery.data?.current.aqi ?? 285;
  const aqiCategory = airQuery.data?.current.aqiCategory ?? 'poor';

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold text-text-primary">
          {lang === 'hi' ? 'कम-उत्सर्जन दैनिक विकल्प' : 'Low-Emission Daily Choices'}
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">
          {lang === 'hi'
            ? 'गंभीर धुंध के दौरान बाहरी सुरक्षा ध्यान में रखते हुए कम-उत्सर्जन यात्रा विकल्प और अनुमानित बचत देखें।'
            : 'Compare transport choices with transparent CO2e estimates and AQI-aware outdoor safety protection.'}
        </p>
      </header>

      <LowEmissionChoices
        currentAqi={currentAqi}
        aqiCategory={aqiCategory}
        lang={lang}
      />
    </div>
  );
}
