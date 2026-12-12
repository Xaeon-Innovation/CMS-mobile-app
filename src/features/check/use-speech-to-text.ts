import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: { [index: number]: { [index: number]: { transcript: string } } } }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

export function useSpeechToText(locale: 'en' | 'ar', unavailableMessage: string) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
  }, []);

  const start = useCallback(
    (onTranscript: (text: string) => void) => {
      if (Platform.OS !== 'web') {
        Alert.alert('', unavailableMessage);
        return;
      }

      const speechWindow = window as SpeechWindow;
      const Ctor = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
      if (!Ctor) {
        Alert.alert('', unavailableMessage);
        return;
      }

      const recognition = new Ctor();
      recognition.lang = locale === 'ar' ? 'ar-AE' : 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) onTranscript(transcript);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    },
    [locale, unavailableMessage],
  );

  const toggle = useCallback(
    (onTranscript: (text: string) => void) => {
      if (listening) {
        stop();
        return;
      }
      start(onTranscript);
    },
    [listening, start, stop],
  );

  return { listening, toggle, stop };
}
