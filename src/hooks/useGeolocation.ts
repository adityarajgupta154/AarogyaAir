import * as React from 'react';

export interface GeolocationResult {
  detecting: boolean;
  error: string | null;
  detectLocation: () => Promise<{ latitude: number; longitude: number } | null>;
}

export function useGeolocation(): GeolocationResult {
  const [detecting, setDetecting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const detectLocation = React.useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setError('Geolocation is not supported in this browser.');
      return null;
    }

    setDetecting(true);
    setError(null);

    return new Promise<{ latitude: number; longitude: number } | null>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setDetecting(false);
          resolve({
            latitude: Math.round(pos.coords.latitude * 100) / 100,
            longitude: Math.round(pos.coords.longitude * 100) / 100,
          });
        },
        () => {
          setDetecting(false);
          setError('Location permission denied. Please choose your city below.');
          resolve(null);
        },
        { enableHighAccuracy: false, timeout: 7000 },
      );
    });
  }, []);

  return { detecting, error, detectLocation };
}
