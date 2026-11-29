import * as React from 'react';
import { KeyRound, Mail } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, Input } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useProfile } from '@/context/ProfileContext';
import { AuthShell, LOGIN_COPY, formatAuthError } from '@/features/auth/AuthShell';

function LoginSecondaryActions({
  c,
  googleEnabled,
  onGoogle,
  onDemo,
}: {
  c: (typeof LOGIN_COPY)['en' | 'hi'];
  googleEnabled: boolean;
  onGoogle: () => void;
  onDemo: () => void;
}): React.ReactElement {
  return (
    <>
      {googleEnabled && (
        <Button
          type="button"
          variant="outline"
          size="md"
          className="w-full"
          onClick={onGoogle}
        >
          {c.google}
        </Button>
      )}
      <Button
        type="button"
        variant="secondary"
        size="md"
        className="w-full"
        onClick={onDemo}
      >
        {c.demo}
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-text-secondary">
        <Link to="/reset-password" className="font-semibold text-teal hover:underline">
          {c.forgot}
        </Link>
        <span>
          {c.newHere}{' '}
          <Link to="/signup" className="font-semibold text-teal hover:underline">
            {c.create}
          </Link>
        </span>
      </div>
    </>
  );
}

export function LoginPage(): React.ReactElement {
  const navigate = useNavigate();
  const location = useLocation();
  const { lang } = useProfile();
  const { signIn, signInWithGoogle, googleEnabled, isConfigured, enterDemoMode } =
    useAuth();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const destination = (location.state as { from?: string } | null)?.from ?? '/app';
  const c = LOGIN_COPY[lang];

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setErrorMsg(null);
    setNotice(null);
    if (!email.trim() || !password) {
      setErrorMsg(c.missingCreds);
      return;
    }
    if (!isConfigured) {
      setNotice(c.noConfig);
      return;
    }
    setSubmitting(true);
    try {
      await signIn(email, password);
      navigate(destination, { replace: true });
    } catch (err) {
      setErrorMsg(formatAuthError(err, lang === 'hi'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title={c.title} description={c.desc}>
      <form
        onSubmit={(e) => {
          void handleSubmit(e);
        }}
        className="space-y-4"
      >
        <Input
          label={c.email}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label={c.password}
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {errorMsg && (
          <p
            role="alert"
            className="rounded-control border border-severe/35 bg-severe-surface px-3 py-2 text-xs font-medium text-severe"
          >
            {errorMsg}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="rounded-control border border-sage bg-surface-mint px-3 py-2 text-xs text-text-heading"
          >
            {notice}
          </p>
        )}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={submitting}
          className="w-full"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          <span>{c.submit}</span>
        </Button>
        <LoginSecondaryActions
          c={c}
          googleEnabled={googleEnabled}
          onGoogle={() => {
            void signInWithGoogle()
              .then(() => navigate(destination, { replace: true }))
              .catch((err) => setErrorMsg(formatAuthError(err, lang === 'hi')));
          }}
          onDemo={() => {
            enterDemoMode();
            navigate(destination);
          }}
        />
      </form>
    </AuthShell>
  );
}

export function SignupPage(): React.ReactElement {
  const navigate = useNavigate();
  const { lang } = useProfile();
  const { signUp, isConfigured, enterDemoMode } = useAuth();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const isHindi = lang === 'hi';

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setErrorMsg(null);
    setNotice(null);
    if (!email.trim() || password.length < 6) {
      setErrorMsg(
        isHindi
          ? 'मान्य ईमेल और कम से कम 6 अक्षरों का पासवर्ड दर्ज करें।'
          : 'Enter a valid email and password of at least 6 characters.',
      );
      return;
    }
    if (!isConfigured) {
      setNotice(
        isHindi
          ? 'Firebase API कुंजी सेट नहीं है। बिना खाते के डेमो मोड उपयोग करें।'
          : 'Firebase API key is not configured yet. Use Demo Workspace below to test immediately.',
      );
      return;
    }
    setSubmitting(true);
    try {
      await signUp(email, password);
      navigate('/app/onboarding', { replace: true });
    } catch (err) {
      setErrorMsg(formatAuthError(err, isHindi));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title={isHindi ? 'अपना आरोग्यएयर खाता बनाएँ' : 'Create your AarogyaAir account'}
      description={
        isHindi
          ? 'परिवार की वायु-सुरक्षा योजना, पूर्वानुमान अलर्ट और विद्यालय सुरक्षा उपकरण सहेजें।'
          : 'Save your household protection plan, alert preferences, and environmental scenarios.'
      }
    >
      <form
        onSubmit={(e) => {
          void handleSubmit(e);
        }}
        className="space-y-4"
      >
        <Input
          label={isHindi ? 'ईमेल पता' : 'Email address'}
          type="email"
          autoComplete="email"
          placeholder="family@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label={isHindi ? 'पासवर्ड बनाएं' : 'Password'}
          type="password"
          autoComplete="new-password"
          helperText={isHindi ? 'न्यूनतम 6 अक्षर' : 'Minimum 6 characters'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {errorMsg && (
          <p
            role="alert"
            className="rounded-control border border-severe/35 bg-severe-surface px-3 py-2 text-xs font-medium text-severe"
          >
            {errorMsg}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="rounded-control border border-sage bg-surface-mint px-3 py-2 text-xs text-text-heading"
          >
            {notice}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={submitting}
          className="w-full"
        >
          {isHindi ? 'खाता बनाएँ' : 'Create Account'}
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="md"
          className="w-full"
          onClick={() => {
            enterDemoMode();
            navigate('/app/onboarding');
          }}
        >
          {isHindi ? 'बिना खाते के शहर चुनें' : 'Explore without account'}
        </Button>

        <p className="pt-2 text-center text-xs text-text-secondary">
          {isHindi ? 'पहले से खाता है?' : 'Already have an account?'}{' '}
          <Link to="/login" className="font-semibold text-teal hover:underline">
            {isHindi ? 'साइन इन करें' : 'Sign in'}
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export function ResetPasswordPage(): React.ReactElement {
  const { lang } = useProfile();
  const { resetPassword, isConfigured } = useAuth();
  const [email, setEmail] = React.useState('');
  const [sent, setSent] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const isHindi = lang === 'hi';

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim()) return;
    if (!isConfigured) {
      setSent(true);
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      setErrorMsg(formatAuthError(err, isHindi));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title={isHindi ? 'पासवर्ड रीसेट करें' : 'Reset your password'}
      description={
        isHindi
          ? 'पंजीकृत ईमेल पर रीसेट लिंक प्राप्त करने के लिए अपना ईमेल दर्ज करें।'
          : 'Enter your registered email to receive password reset instructions.'
      }
    >
      <form
        onSubmit={(e) => {
          void handleSubmit(e);
        }}
        className="space-y-4"
      >
        <Input
          label={isHindi ? 'ईमेल पता' : 'Email address'}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        {errorMsg && (
          <p
            role="alert"
            className="rounded-control border border-severe/35 bg-severe-surface px-3 py-2 text-xs font-medium text-severe"
          >
            {errorMsg}
          </p>
        )}
        {sent && (
          <p
            role="status"
            className="rounded-control border border-sage bg-surface-mint px-3 py-2 text-xs text-text-heading"
          >
            {isConfigured
              ? isHindi
                ? 'यदि यह ईमेल पंजीकृत है तो रीसेट लिंक भेज दिया गया है।'
                : 'Password reset instructions sent if this email is registered.'
              : isHindi
                ? 'Firebase API कुंजी कॉन्फ़िगर होने पर रीसेट ईमेल सीधे भेजे जाएँगे।'
                : 'When Firebase Auth is configured with an API key, password reset emails are dispatched directly.'}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={submitting}
          className="w-full"
        >
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          <span>{isHindi ? 'रीसेट लिंक भेजें' : 'Send Reset Link'}</span>
        </Button>

        <p className="pt-2 text-center text-xs text-text-secondary">
          <Link to="/login" className="font-semibold text-teal hover:underline">
            {isHindi ? 'साइन इन पर वापस जाएँ' : 'Back to Sign In'}
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
