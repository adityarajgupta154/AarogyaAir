import * as React from 'react';
import { Mic, MicOff, RefreshCw, Send, ShieldAlert, Square, Volume2 } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
  Toggle,
} from '@/components/ui';
import {
  useVoiceCopilot,
  type VoiceCopilotState,
} from '@/features/voice/useVoiceCopilot';
import { SAMPLE_VOICE_QUESTIONS } from '@/features/voice/voiceSpeech';
import type { PreferredLanguage, VoiceQueryResponse } from '@/types';

const VOICE_COPY: Record<
  PreferredLanguage,
  {
    title: string;
    subtitle: string;
    cardTitle: string;
    langLabel: string;
    stopListening: string;
    tapSpeak: string;
    stopSpeaking: string;
    retry: string;
    autoSpeak: string;
    noSpeech: string;
    inputLabel: string;
    placeholder: string;
    ask: string;
    speakBtn: string;
  }
> = {
  en: {
    title: 'AarogyaAir Voice Copilot',
    subtitle:
      'Ask questions by voice or keyboard in Hindi or English using validated live air-quality and family context.',
    cardTitle: 'Speak or Type Your Question',
    langLabel: 'Voice language',
    stopListening: 'Stop listening',
    tapSpeak: 'Tap to speak',
    stopSpeaking: 'Stop speaking',
    retry: 'Retry',
    autoSpeak: 'Read answers aloud (Text-to-Speech)',
    noSpeech:
      'Note: Browser microphone speech recognition is unavailable here; typed fallback is active below.',
    inputLabel: 'Type a question',
    placeholder: 'e.g., When is the next cleaner window?',
    ask: 'Ask',
    speakBtn: 'Speak',
  },
  hi: {
    title: 'आरोग्यएयर वॉइस सहायक (Voice AI)',
    subtitle:
      'हिंदी या अंग्रेज़ी में बोलकर या लिखकर आज की हवा, स्वच्छ समय और सुरक्षा योजना के बारे में पूछें।',
    cardTitle: 'आवाज़ और टाइप इनपुट',
    langLabel: 'भाषा',
    stopListening: 'सुनना रोकें',
    tapSpeak: 'बोलकर पूछें',
    stopSpeaking: 'बोलना रोकें',
    retry: 'पुनः प्रयास करें',
    autoSpeak: 'उत्तर बोलकर सुनाएँ (Text-to-Speech)',
    noSpeech: 'नोट: ब्राउज़र में Web Speech इनपुट उपलब्ध नहीं है; नीचे टाइप इनपुट सक्रिय है।',
    inputLabel: 'अपना प्रश्न लिखें',
    placeholder: 'जैसे: मुझे अभी क्या करना चाहिए?',
    ask: 'पूछें',
    speakBtn: 'सुनें',
  },
};

function VoiceInputCard({ voice }: { voice: VoiceCopilotState }): React.ReactElement {
  const c = VOICE_COPY[voice.voiceLang];
  return (
    <Card surface="mint" className="border-sage">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-lg">{c.cardTitle}</CardTitle>
          <div className="w-40">
            <Select
              label={c.langLabel}
              value={voice.voiceLang}
              onValueChange={(v) => voice.setVoiceLang(v as PreferredLanguage)}
              options={[
                { value: 'en', label: 'English (IN)' },
                { value: 'hi', label: 'हिन्दी (Hindi)' },
              ]}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant={voice.listening ? 'amber' : 'primary'}
            size="lg"
            onClick={voice.toggleListening}
          >
            {voice.listening ? (
              <MicOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Mic className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{voice.listening ? c.stopListening : c.tapSpeak}</span>
          </Button>
          {voice.speaking && (
            <Button variant="danger" size="md" onClick={voice.stopSpeaking}>
              <Square className="h-4 w-4" aria-hidden="true" />
              <span>{c.stopSpeaking}</span>
            </Button>
          )}
          {voice.lastQuery && (
            <Button
              variant="outline"
              size="md"
              isLoading={voice.loading}
              onClick={() => {
                if (voice.lastQuery) void voice.submitQuestion(voice.lastQuery);
              }}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>{c.retry}</span>
            </Button>
          )}
        </div>
        <Toggle
          label={c.autoSpeak}
          checked={voice.autoSpeak}
          onCheckedChange={voice.setAutoSpeak}
        />
        {!voice.speechSupported && (
          <p className="text-xs text-text-secondary">{c.noSpeech}</p>
        )}
        {voice.micNotice && (
          <p
            role="status"
            className="rounded-control border border-amber-fill bg-amber-surface px-3 py-2 text-xs font-medium text-text-primary"
          >
            {voice.micNotice}
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void voice.submitQuestion(voice.queryText);
          }}
          className="flex flex-col gap-2 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <Input
              label={c.inputLabel}
              placeholder={c.placeholder}
              value={voice.queryText}
              onChange={(e) => voice.setQueryText(e.target.value)}
            />
          </div>
          <Button type="submit" variant="primary" size="md" isLoading={voice.loading}>
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{c.ask}</span>
          </Button>
        </form>
        <div className="flex flex-wrap gap-2 pt-1">
          {SAMPLE_VOICE_QUESTIONS[voice.voiceLang].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                voice.setQueryText(q);
                void voice.submitQuestion(q);
              }}
              className="rounded-full border border-sage bg-surface-primary px-3 py-1.5 text-xs font-medium text-text-heading hover:bg-mint-fresh"
            >
              {q}
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function VoiceAnswerCard({
  item,
  speakLabel,
  onSpeak,
}: {
  item: VoiceQueryResponse;
  speakLabel: string;
  onSpeak: () => void;
}): React.ReactElement {
  return (
    <Card surface="primary">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-text-muted">Asked: “{item.query}”</p>
          <div className="flex items-center gap-2">
            <Badge variant="info">
              CPCB AQI {item.dataSummary.aqi} · PM2.5 {item.dataSummary.pm25} µg/m³
            </Badge>
            <Badge variant={item.source === 'ai' ? 'safe' : 'neutral'}>
              {item.source === 'ai' ? 'AI Verified' : 'Deterministic Engine'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-base leading-relaxed text-text-primary">{item.replyText}</p>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5 text-xs text-text-muted">
          <span className="flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
            {item.disclaimer}
          </span>
          <Button variant="ghost" size="sm" onClick={onSpeak}>
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{speakLabel}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function VoiceAssistantPage(): React.ReactElement {
  const voice = useVoiceCopilot();
  const c = VOICE_COPY[voice.voiceLang];

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-1.5">
        <h1 className="font-heading text-2xl font-extrabold text-text-heading sm:text-3xl">
          {c.title}
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">{c.subtitle}</p>
      </header>
      <VoiceInputCard voice={voice} />
      {voice.history.length > 0 && (
        <section aria-label="Voice answers" className="space-y-4">
          {voice.history.map((item, index) => (
            <VoiceAnswerCard
              key={`${item.query}-${index}`}
              item={item}
              speakLabel={c.speakBtn}
              onSpeak={() => voice.speakText(item.speechText, item.lang)}
            />
          ))}
        </section>
      )}
    </div>
  );
}
