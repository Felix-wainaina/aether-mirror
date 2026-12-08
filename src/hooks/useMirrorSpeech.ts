import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  BriefingHeadline,
  ScheduleItem,
  VoiceCommandAction,
  VoiceStatus,
} from '../types/mirror';
import type { SpeechRecognitionInstance } from '../types/speech';

interface UseMirrorSpeechOptions {
  schedule: ScheduleItem[];
  briefings: BriefingHeadline[];
  weatherSummary: string;
  onExecuteAction: (action: VoiceCommandAction) => void;
}

export interface UseMirrorSpeechReturn {
  voiceStatus: VoiceStatus;
  transcript: string;
  assistantReply: string;
  isSupported: boolean;
  isMuted: boolean;
  startListening: () => void;
  stopListening: () => void;
  speak: (text: string) => void;
  toggleMute: () => void;
  runSimulatedCommand: (phrase: string) => void;
}

/**
 * Bidirectional Web Speech engine:
 * - Speech-to-Text (SpeechRecognition) for hands-free voice commands
 * - Text-to-Speech (SpeechSynthesis) for natural spoken mirror feedback
 */
export function useMirrorSpeech({
  schedule,
  briefings,
  weatherSummary,
  onExecuteAction,
}: UseMirrorSpeechOptions): UseMirrorSpeechReturn {
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const [transcript, setTranscript] = useState<string>('');
  const [assistantReply, setAssistantReply] = useState<string>(
    'Tap the mic or say "Start my morning routine."'
  );
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  // Keep latest data in refs so voice callbacks never capture stale state
  const contextRef = useRef({ schedule, briefings, weatherSummary, onExecuteAction, isMuted });
  useEffect(() => {
    contextRef.current = { schedule, briefings, weatherSummary, onExecuteAction, isMuted };
  }, [schedule, briefings, weatherSummary, onExecuteAction, isMuted]);

  const isSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  /**
   * Speaks text aloud via Web Speech Synthesis and updates HUD captions.
   */
  const speak = useCallback((text: string) => {
    setAssistantReply(text);

    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      contextRef.current.isMuted
    ) {
      setVoiceStatus('idle');
      return;
    }

    // Cancel any ongoing utterance before starting a new one
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.02;
    utterance.pitch = 1.0;

    // Prefer a natural English voice if available on the OS
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.startsWith('en') && v.name.includes('Natural')) ||
      voices.find((v) => v.lang.startsWith('en-GB') || v.lang.startsWith('en-US'));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => setVoiceStatus('speaking');
    utterance.onend = () => setVoiceStatus('idle');
    utterance.onerror = () => setVoiceStatus('idle');

    window.speechSynthesis.speak(utterance);
  }, []);

  /**
   * Natural Language Intent Parser:
   * Translates spoken commands into mirror UI mutations + spoken responses.
   */
  const processCommand = useCallback(
    (rawPhrase: string) => {
      const normalized = rawPhrase.toLowerCase().trim();
      setTranscript(rawPhrase);
      setVoiceStatus('processing');

      const {
        schedule: currentSchedule,
        briefings: currentBriefings,
        weatherSummary: weather,
      } = contextRef.current;

      let action: VoiceCommandAction;

      if (normalized.includes('morning routine') || normalized.includes('start my day')) {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const nextTask = currentSchedule.find((item) => !item.completed);
        const taskPart = nextTask
          ? `Your first upcoming task is ${nextTask.title} at ${nextTask.time}.`
          : 'Your agenda is clear today.';
        action = {
          spokenReply: `Good morning Felix. It is ${timeStr}. ${weather} ${taskPart} Activating daylight vanity illumination.`,
          setHudMode: 'ambient',
          setLightPreset: 'daylight',
        };
      } else if (
        normalized.includes('time') ||
        normalized.includes('date') ||
        normalized.includes('day')
      ) {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const dateStr = now.toLocaleDateString([], {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
        });
        action = {
          spokenReply: `It is currently ${timeStr} on ${dateStr}.`,
          setWidgetVisibility: { id: 'clock', visible: true },
        };
      } else if (
        normalized.includes('weather') ||
        normalized.includes('temperature') ||
        normalized.includes('rain')
      ) {
        action = {
          spokenReply: weather,
          setWidgetVisibility: { id: 'weather', visible: true },
        };
      } else if (normalized.includes('remind me to ')) {
        const taskText = rawPhrase.replace(/.*remind me to /i, '').trim();
        action = taskText
          ? {
              spokenReply: `Added "${taskText}" to your mirror schedule.`,
              addScheduleTitle: taskText,
              setWidgetVisibility: { id: 'schedule', visible: true },
            }
          : {
              spokenReply: 'What would you like me to remind you to do?',
            };
      } else if (
        normalized.includes('schedule') ||
        normalized.includes('tasks') ||
        normalized.includes('agenda')
      ) {
        const pending = currentSchedule.filter((item) => !item.completed);
        const summary =
          pending.length === 0
            ? 'Your schedule is completely clear for the rest of the day.'
            : `You have ${pending.length} upcoming items. Next up is ${pending[0].title} at ${pending[0].time}.`;
        action = {
          spokenReply: summary,
          setWidgetVisibility: { id: 'schedule', visible: true },
        };
      } else if (
        normalized.includes('briefing') ||
        normalized.includes('news') ||
        normalized.includes('headlines')
      ) {
        const topHeadline = currentBriefings[0]?.headline ?? 'No new headlines at the moment.';
        action = {
          spokenReply: `Here is your top briefing: ${topHeadline}`,
          setWidgetVisibility: { id: 'briefing', visible: true },
        };
      } else if (
        normalized.includes('health') ||
        normalized.includes('wellness') ||
        normalized.includes('vitals')
      ) {
        action = {
          spokenReply:
            'Your wellness vitals look balanced: 7 hours 40 minutes of sleep and 68 beats per minute resting heart rate.',
          setWidgetVisibility: { id: 'wellness', visible: true },
        };
      } else if (normalized.includes('warm light') || normalized.includes('warm glow')) {
        action = {
          spokenReply: 'Switching vanity halo lighting to warm ambient mode.',
          setLightPreset: 'warm',
        };
      } else if (normalized.includes('daylight') || normalized.includes('bright light')) {
        action = {
          spokenReply: 'Activating crisp daylight studio illumination.',
          setLightPreset: 'daylight',
        };
      } else if (normalized.includes('studio light')) {
        action = {
          spokenReply: 'Activating balanced studio ring illumination.',
          setLightPreset: 'studio',
        };
      } else if (normalized.includes('lights off') || normalized.includes('light off')) {
        action = {
          spokenReply: 'Turning off vanity edge illumination.',
          setLightPreset: 'off',
        };
      } else if (
        normalized.includes('clear mirror') ||
        normalized.includes('hide all') ||
        normalized.includes('clean mode')
      ) {
        action = {
          spokenReply:
            'Clearing the mirror surface. Say "Show ambient HUD" whenever you want widgets back.',
          setHudMode: 'clear',
        };
      } else if (normalized.includes('minimal')) {
        action = {
          spokenReply: 'Switching to minimal corner telemetry.',
          setHudMode: 'minimal',
        };
      } else if (
        normalized.includes('show all') ||
        normalized.includes('ambient') ||
        normalized.includes('full hud')
      ) {
        action = {
          spokenReply: 'Restoring full peripheral smart mirror HUD.',
          setHudMode: 'ambient',
        };
      } else if (normalized.includes('camera off') || normalized.includes('privacy')) {
        action = {
          spokenReply: 'Engaging camera privacy shutter.',
          toggleCameraPrivacy: true,
        };
      } else if (
        normalized.includes('hello') ||
        normalized.includes('hi mirror') ||
        normalized.includes('hey mirror')
      ) {
        action = {
          spokenReply:
            'Good day. AetherOS is active. Ask me about the weather, your schedule, lighting, or morning routine.',
        };
      } else {
        action = {
          spokenReply: `I heard "${rawPhrase}". Try asking for your morning routine, the weather, your schedule, warm light, or clear mirror.`,
        };
      }

      contextRef.current.onExecuteAction(action);
      speak(action.spokenReply);
    },
    [speak]
  );

  // Initialize SpeechRecognition instance once
  useEffect(() => {
    if (!isSupported) {
      setVoiceStatus('unsupported');
      return;
    }

    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) return;

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setVoiceStatus('listening');
      setTranscript('');
    };

    recognition.onresult = (event) => {
      let interim = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }

      if (interim) {
        setTranscript(interim);
      }

      if (finalTranscript) {
        processCommand(finalTranscript);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'no-speech') {
        setAssistantReply('No speech detected. Tap the microphone to try again.');
      } else if (event.error === 'not-allowed') {
        setAssistantReply('Microphone blocked. Allow mic permission or use the quick voice chips.');
      }
      setVoiceStatus('idle');
    };

    recognition.onend = () => {
      setVoiceStatus((prev) => (prev === 'listening' ? 'idle' : prev));
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported, processCommand]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    try {
      recognitionRef.current.start();
    } catch {
      // Ignore InvalidStateError if already started
    }
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setVoiceStatus('idle');
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        setVoiceStatus('idle');
      }
      return next;
    });
  }, []);

  return {
    voiceStatus,
    transcript,
    assistantReply,
    isSupported,
    isMuted,
    startListening,
    stopListening,
    speak,
    toggleMute,
    runSimulatedCommand: processCommand,
  };
}