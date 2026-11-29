export interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

export interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

export function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export const SAMPLE_VOICE_QUESTIONS = {
  en: [
    "What is today's air quality?",
    'What should I do now?',
    'When is the next cleaner window?',
    'Is outdoor exercise advisable right now?',
    'Explain my protection plan',
    'Summarize my exposure timeline',
    'Compare two travel options',
  ],
  hi: [
    'आज की वायु गुणवत्ता कैसी है?',
    'मुझे अभी क्या करना चाहिए?',
    'अगला बेहतर समय कब है?',
    'क्या अभी बाहरी व्यायाम सुरक्षित है?',
    'मेरी सुरक्षा योजना समझाएँ',
    'मेरा दैनिक संपर्क सारांश बताएँ',
  ],
} as const;
