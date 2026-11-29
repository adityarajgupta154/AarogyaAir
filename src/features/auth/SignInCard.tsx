import * as React from 'react';
import { ArrowRight, Eye, EyeOff, LayoutGrid, Lock, Mail, Wind } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';
import type { LOGIN_COPY } from '@/features/auth/AuthShell';

export interface SignInCardProps {
  c: (typeof LOGIN_COPY)['en' | 'hi'];
  isHindi: boolean;
  email: string;
  onEmailChange: (value: string) => void;
  password: string;
  onPasswordChange: (value: string) => void;
  submitting: boolean;
  errorMsg: string | null;
  notice: string | null;
  googleEnabled: boolean;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onGoogle: () => void;
  onDemo: () => void;
}

function CardHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}): React.ReactElement {
  return (
    <div className="space-y-3 text-center">
      <div className="flex items-center justify-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E4F2EB] text-[#126B53]">
          <Wind className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="font-heading text-2xl font-bold tracking-tight text-[#124E49] sm:text-[1.65rem]">
          {title}
        </h2>
      </div>
      <p className="mx-auto max-w-sm text-sm leading-relaxed text-[#55676C]">
        {description}
      </p>
    </div>
  );
}

function EmailField({
  label,
  isHindi,
  value,
  onChange,
}: {
  label: string;
  isHindi: boolean;
  value: string;
  onChange: (value: string) => void;
}): React.ReactElement {
  const emailId = React.useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={emailId} className="text-sm font-semibold text-[#24343A]">
        {label}
        <span className="ml-1 text-amber" aria-hidden="true">
          *
        </span>
      </label>
      <div className="relative flex items-center">
        <Mail
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#55676C]"
          aria-hidden="true"
        />
        <input
          id={emailId}
          type="email"
          autoComplete="email"
          placeholder={isHindi ? 'अपना ईमेल पता दर्ज करें' : 'Enter your email address'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
          className="min-h-[48px] w-full rounded-xl border border-[#D4E2DD] bg-white pl-10 pr-4 text-sm text-[#24343A] placeholder:text-[#55676C]/80 transition-colors focus-visible:border-[#126B53] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B63]"
        />
      </div>
    </div>
  );
}

function PasswordField({
  label,
  isHindi,
  value,
  onChange,
}: {
  label: string;
  isHindi: boolean;
  value: string;
  onChange: (value: string) => void;
}): React.ReactElement {
  const passwordId = React.useId();
  const [showPassword, setShowPassword] = React.useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={passwordId} className="text-sm font-semibold text-[#24343A]">
        {label}
        <span className="ml-1 text-amber" aria-hidden="true">
          *
        </span>
      </label>
      <div className="relative flex items-center">
        <Lock
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#55676C]"
          aria-hidden="true"
        />
        <input
          id={passwordId}
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder={isHindi ? 'अपना पासवर्ड दर्ज करें' : 'Enter your password'}
          value={value}
          onChange={(e) => onPasswordChangeProp(onChange, e.target.value)}
          required
          className="min-h-[48px] w-full rounded-xl border border-[#D4E2DD] bg-white pl-10 pr-11 text-sm text-[#24343A] placeholder:text-[#55676C]/80 transition-colors focus-visible:border-[#126B53] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B63]"
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={
            showPassword
              ? isHindi
                ? 'पासवर्ड छिपाएँ'
                : 'Hide password'
              : isHindi
                ? 'पासवर्ड दिखाएँ'
                : 'Show password'
          }
          className="absolute right-2 flex h-9 w-9 items-center justify-center rounded-lg text-[#55676C] transition-colors hover:bg-[#EAF4EE] hover:text-[#124E49] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B63]"
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}

function onPasswordChangeProp(fn: (v: string) => void, val: string): void {
  fn(val);
}

/**
 * Rounded white authentication card featuring left-aligned input icons,
 * password visibility toggle, primary Sign In CTA, and Demo Workspace fallback.
 */
export function SignInCard({
  c,
  isHindi,
  email,
  onEmailChange,
  password,
  onPasswordChange,
  submitting,
  errorMsg,
  notice,
  googleEnabled,
  onSubmit,
  onGoogle,
  onDemo,
}: SignInCardProps): React.ReactElement {
  return (
    <div className="w-full max-w-[470px] rounded-[28px] border border-white/90 bg-white/95 p-6 shadow-[0_24px_64px_-12px_rgba(18,78,73,0.16)] backdrop-blur-sm sm:p-9">
      <CardHeader title={c.title} description={c.desc} />

      <form
        onSubmit={(e) => {
          void onSubmit(e);
        }}
        className="mt-7 space-y-5"
      >
        <EmailField
          label={c.email}
          isHindi={isHindi}
          value={email}
          onChange={onEmailChange}
        />
        <PasswordField
          label={c.password}
          isHindi={isHindi}
          value={password}
          onChange={onPasswordChange}
        />

        {errorMsg && (
          <p
            role="alert"
            className="rounded-xl border border-severe/35 bg-severe-surface px-3.5 py-2.5 text-xs font-medium text-severe"
          >
            {errorMsg}
          </p>
        )}

        {notice && (
          <p
            role="status"
            className="rounded-xl border border-sage bg-surface-mint px-3.5 py-2.5 text-xs text-text-heading"
          >
            {notice}
          </p>
        )}

        <div className="space-y-3 pt-1">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={submitting}
            className="min-h-[50px] w-full rounded-xl bg-[#126B53] text-base font-semibold text-white shadow-sm hover:bg-[#0E5743]"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{c.submit}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>

          {googleEnabled && (
            <Button
              type="button"
              variant="outline"
              size="md"
              className="min-h-[46px] w-full rounded-xl border-[#D4E2DD] text-sm font-semibold text-[#124E49]"
              onClick={onGoogle}
            >
              {c.google}
            </Button>
          )}

          <Button
            type="button"
            variant="secondary"
            size="md"
            className="min-h-[48px] w-full rounded-xl border border-[#C6E2D2] bg-[#EAF4EE] text-sm font-semibold text-[#124E49] hover:bg-[#DCEEE3]"
            onClick={onDemo}
          >
            <LayoutGrid className="h-4 w-4 text-[#14804A]" aria-hidden="true" />
            <span>{c.demo}</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-[#55676C]">
          <Link
            to="/reset-password"
            className="inline-flex min-h-[28px] items-center font-semibold text-[#126B53] hover:underline"
          >
            {c.forgot}
          </Link>
          <span
            className="hidden h-3.5 w-px bg-[#D4E2DD] sm:inline-block"
            aria-hidden="true"
          />
          <span className="inline-flex min-h-[28px] items-center gap-1">
            <span>{c.newHere}</span>
            <Link to="/signup" className="font-semibold text-[#126B53] hover:underline">
              {c.create}
            </Link>
          </span>
        </div>
      </form>
    </div>
  );
}
