import * as React from 'react';
import { Check, Copy, Download, MessageSquareShare } from 'lucide-react';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { PreferredLanguage } from '@/types';
import { Button } from '@/components/ui/Button';

export async function copyAdvisoryText(
  text: string,
  clipboard:
    { writeText: (value: string) => Promise<void> } | undefined = typeof navigator !==
  'undefined'
    ? navigator.clipboard
    : undefined,
): Promise<boolean> {
  if (!clipboard?.writeText) return false;
  try {
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export interface ShareActionsProps {
  communityName: string;
  advisoryText: string;
  onCopy?: (text: string) => void;
  onDownload?: () => void;
  lang?: PreferredLanguage;
  className?: string;
}

export function ShareActions({
  communityName,
  advisoryText,
  onCopy,
  onDownload,
  lang = 'en',
  className,
}: ShareActionsProps): React.ReactElement {
  const [copied, setCopied] = React.useState(false);
  const [sharedStatus, setSharedStatus] = React.useState('');

  const handleCopy = async (): Promise<void> => {
    const ok = await copyAdvisoryText(advisoryText);
    if (ok) {
      setCopied(true);
      onCopy?.(advisoryText);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownload = (): void => {
    if (onDownload) {
      onDownload();
      return;
    }
    const blob = new Blob([advisoryText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${communityName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-advisory.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(advisoryText)}`;

  return (
    <div className={cn('flex flex-wrap items-center gap-3 pt-1', className)}>
      <Button
        variant="primary"
        size="md"
        onClick={() => {
          void handleCopy();
        }}
      >
        {copied ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{copied ? t('community.copied', lang) : t('community.copy', lang)}</span>
      </Button>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          setSharedStatus(
            lang === 'hi' ? 'WhatsApp साझा खुला' : 'Opened WhatsApp share dialog',
          )
        }
        className={cn(
          'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-control border border-border-default bg-surface-elevated px-4 py-2 text-sm font-medium text-text-primary transition-colors duration-fast ease-calm',
          'hover:bg-surface-interactive hover:border-border-strong',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base',
        )}
      >
        <MessageSquareShare className="h-4 w-4 text-teal" aria-hidden="true" />
        <span>{t('community.share', lang)}</span>
      </a>

      <Button variant="outline" size="md" onClick={handleDownload}>
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>{t('community.download', lang)}</span>
      </Button>

      <span className="sr-only" aria-live="polite">
        {copied
          ? lang === 'hi'
            ? 'सलाह क्लिपबोर्ड पर कॉपी हो गई'
            : 'Advisory copied to clipboard'
          : sharedStatus}
      </span>
    </div>
  );
}
