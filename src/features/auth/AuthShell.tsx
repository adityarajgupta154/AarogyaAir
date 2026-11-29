import * as React from 'react';
import { ArrowLeft, ShieldCheck, Wind } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Card, CardContent, CardDescription, CardHeader } from '@/components/ui';
import { useProfile } from '@/context/ProfileContext';
import { useRouteMetadata } from '@/hooks/useRouteMetadata';

export const LOGIN_COPY = {
  en: {
    missingCreds: 'Enter your email and password to sign in.',
    noConfig:
      'Firebase API key (VITE_FIREBASE_API_KEY in .env) is not set yet. Open Demo Workspace below to explore.',
    title: 'Sign in to AarogyaAir',
    desc: 'Access your household daily protection plan, predictive alerts, and saved scenarios.',
    email: 'Email address',
    password: 'Password',
    submit: 'Sign In',
    google: 'Continue with Google',
    demo: 'Continue to Demo Workspace',
    forgot: 'Forgot password?',
    newHere: 'New here?',
    create: 'Create account',
  },
  hi: {
    missingCreds: 'कृपया ईमेल और पासवर्ड दर्ज करें।',
    noConfig: 'Firebase API कुंजी कॉन्फ़िगर नहीं है। आप नीचे डेमो कार्यक्षेत्र खोल सकते हैं।',
    title: 'आरोग्यएयर में साइन इन करें',
    desc: 'अपने परिवार की दैनिक वायु योजना, अलर्ट और सहेजे गए परिदृश्यों तक पहुँचें।',
    email: 'ईमेल पता',
    password: 'पासवर्ड',
    submit: 'साइन इन करें',
    google: 'Google से जारी रखें',
    demo: 'डेमो कार्यक्षेत्र में जारी रखें',
    forgot: 'पासवर्ड भूल गए?',
    newHere: 'नया खाता?',
    create: 'साइन अप करें',
  },
} as const;

export function formatAuthError(err: unknown, isHindi: boolean): string {
  const msg = err instanceof Error ? err.message : '';
  if (msg.includes('invalid-credential') || msg.includes('wrong-password')) {
    return isHindi ? 'ईमेल या पासवर्ड सही नहीं है।' : 'Email or password did not match.';
  }
  if (msg.includes('email-already-in-use')) {
    return isHindi
      ? 'यह ईमेल पहले से पंजीकृत है।'
      : 'An account already exists with this email.';
  }
  if (msg.includes('too-many-requests')) {
    return isHindi
      ? 'बहुत अधिक प्रयास। कृपया कुछ देर बाद पुनः प्रयास करें।'
      : 'Too many attempts. Please wait briefly and try again.';
  }
  return msg || (isHindi ? 'प्रमाणन विफल रहा।' : 'Authentication request failed.');
}

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}): React.ReactElement {
  useRouteMetadata();
  const { lang } = useProfile();

  return (
    <div className="flex min-h-screen flex-col justify-between bg-surface-base px-4 py-8 sm:px-6">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-text-heading hover:text-teal"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{lang === 'hi' ? 'मुख्य पृष्ठ' : 'Back to home'}</span>
        </Link>

        <Link
          to="/"
          className="flex items-center gap-2 font-heading text-base font-extrabold text-text-heading"
        >
          <Wind className="h-5 w-5 text-teal" aria-hidden="true" />
          <span>AarogyaAir</span>
        </Link>
      </div>

      <main className="mx-auto my-8 w-full max-w-md">
        <Card surface="primary">
          <CardHeader>
            <Badge
              variant="safe"
              className="w-fit"
              icon={<ShieldCheck className="h-3.5 w-3.5" />}
            >
              {lang === 'hi' ? 'सुरक्षित खाता पहुँच' : 'AarogyaAir Account'}
            </Badge>
            <h1 className="pt-2 font-heading text-2xl font-extrabold text-text-heading">
              {title}
            </h1>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>{children}</CardContent>
        </Card>
      </main>

      <p className="mx-auto max-w-md text-center text-xs text-text-muted">
        {lang === 'hi'
          ? 'गोपनीयता: व्यक्तिगत चिकित्सा रिकॉर्ड कभी आवश्यक नहीं हैं।'
          : 'Privacy-first: No clinical records or exact street addresses required.'}
      </p>
    </div>
  );
}
