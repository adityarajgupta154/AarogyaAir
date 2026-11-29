import * as React from 'react';
import { useProfile } from '@/context/ProfileContext';
import { queryVoiceAssistant } from '@/lib/api';
import type { PreferredLanguage, VoiceQueryResponse } from '@/types';
import { getSpeechRecognitionCtor, type SpeechRecognitionLike } from './voiceSpeech';

export interface VoiceCopilotState {
  voiceLang: PreferredLanguage;
  setVoiceLang: (lang: PreferredLanguage) => void;
  queryText: string;
  setQueryText: (val: string) => void;
  listening: boolean;
  micNotice: string | null;
  autoSpeak: boolean;
  setAutoSpeak: (val: boolean) => void;
  speaking: boolean;
  loading: boolean;
  history: VoiceQueryResponse[];
  lastQuery: string | null;
  speechSupported: boolean;
  stopSpeaking: () => void;
  speakText: (text: string, targetLang: PreferredLanguage) => void;
  submitQuestion: (text: string) => Promise<void>;
  toggleListening: () => void;
}

function createSpeechSession(options: {
  voiceLang: PreferredLanguage;
  onTranscript: (transcript: string) => void;
  onNotice: (message: string) => void;
  onStop: () => void;
}): SpeechRecognitionLike | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    options.onNotice(
      options.voiceLang === 'hi'
        ? 'इस ब्राउज़र में माइक्रोफ़ोन स्पीच इनपुट उपलब्ध नहीं है — कृपया नीचे अपना प्रश्न टाइप करें।'
        : 'Speech recognition is unavailable in this browser — use the typed fallback below.',
    );
    return null;
  }
  const rec = new Ctor();
  rec.lang = options.voiceLang === 'hi' ? 'hi-IN' : 'en-IN';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (event) => {
    const transcript = event.results[0]?.[0]?.transcript ?? '';
    if (transcript.trim()) options.onTranscript(transcript);
  };
  rec.onerror = (event) => {
    options.onStop();
    const denied = event.error === 'not-allowed' || event.error === 'service-not-allowed';
    options.onNotice(
      denied
        ? options.voiceLang === 'hi'
          ? 'माइक्रोफ़ोन अनुमति अस्वीकृत है। आप नीचे प्रश्न टाइप कर सकते हैं।'
          : 'Microphone permission denied — use the typed input below anytime.'
        : options.voiceLang === 'hi'
          ? 'आवाज़ स्पष्ट नहीं मिली। कृपया फिर से बोलें या टाइप करें।'
          : 'Could not capture audio clearly. Retry speaking or type below.',
    );
  };
  rec.onend = options.onStop;
  return rec;
}

/** Manages voice recognition, text-to-speech playback, and typed voice assistant queries. */
export function useVoiceCopilot(): VoiceCopilotState {
  const { profile, lang } = useProfile();
  const [voiceLang, setVoiceLang] = React.useState<PreferredLanguage>(lang);
  const [queryText, setQueryText] = React.useState('');
  const [listening, setListening] = React.useState(false);
  const [micNotice, setMicNotice] = React.useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = React.useState(true);
  const [speaking, setSpeaking] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [history, setHistory] = React.useState<VoiceQueryResponse[]>([]);
  const [lastQuery, setLastQuery] = React.useState<string | null>(null);

  const recognitionRef = React.useRef<SpeechRecognitionLike | null>(null);
  const speechSupported = Boolean(getSpeechRecognitionCtor());

  const stopSpeaking = React.useCallback((): void => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window)
      window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speakText = React.useCallback(
    (text: string, targetLang: PreferredLanguage): void => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = targetLang === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [],
  );

  React.useEffect(
    () => () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    },
    [stopSpeaking],
  );

  const submitQuestion = React.useCallback(
    async (text: string): Promise<void> => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setLastQuery(trimmed);
      setLoading(true);
      setMicNotice(null);
      try {
        const serverProfileId =
          profile?.id &&
          profile.id.startsWith('prof_') &&
          !profile.id.startsWith('prof_local_')
            ? profile.id
            : undefined;
        const response = await queryVoiceAssistant({
          query: trimmed,
          latitude: profile?.location.latitude ?? 28.59,
          longitude: profile?.location.longitude ?? 77.05,
          locationLabel: profile?.location.label ?? 'Dwarka, New Delhi',
          profileId: serverProfileId,
          lang: voiceLang,
        });
        setHistory((prev) => [response, ...prev]);
        if (autoSpeak) speakText(response.speechText, voiceLang);
      } catch {
        setMicNotice(
          voiceLang === 'hi'
            ? 'वॉइस सहायक तक पहुँचने में समस्या आई।'
            : 'Unable to reach Voice Copilot right now. Please retry.',
        );
      } finally {
        setLoading(false);
      }
    },
    [profile, voiceLang, autoSpeak, speakText],
  );

  const toggleListening = (): void => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    setMicNotice(null);
    const rec = createSpeechSession({
      voiceLang,
      onTranscript: (t) => {
        setQueryText(t);
        void submitQuestion(t);
      },
      onNotice: setMicNotice,
      onStop: () => setListening(false),
    });
    if (!rec) return;
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  return {
    voiceLang,
    setVoiceLang,
    queryText,
    setQueryText,
    listening,
    micNotice,
    autoSpeak,
    setAutoSpeak,
    speaking,
    loading,
    history,
    lastQuery,
    speechSupported,
    stopSpeaking,
    speakText,
    submitQuestion,
    toggleListening,
  };
}
