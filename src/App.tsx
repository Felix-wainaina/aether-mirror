import { useCallback, useEffect, useState } from 'react';
import { Info, Radio } from 'lucide-react';
import { INITIAL_BRIEFINGS, INITIAL_SCHEDULE, WEATHER_DATA } from './data/mockMirrorData';
import { useMirrorCamera } from './hooks/useMirrorCamera';
import { useMirrorSpeech } from './hooks/useMirrorSpeech';
import type {
  MirrorHudMode,
  MirrorWidgetId,
  ScheduleItem,
  VanityLightPreset,
  VoiceCommandAction,
} from './types/mirror';
import { mirrorAudio } from './utils/mirrorAudio';
import { MirrorSurface } from './components/MirrorSurface';
import { PeripheralWidgets } from './components/PeripheralWidgets';
import { ControlDock } from './components/ControlDock';
import { OpticalBootOverlay } from './components/OpticalBootOverlay';
import { HciGuideModal } from './components/HciGuideModal';

const LIGHT_ORDER: VanityLightPreset[] = ['off', 'daylight', 'warm', 'studio'];

export function App() {
  // Boot calibration & HCI specification modal states
  const [isBooting, setIsBooting] = useState<boolean>(true);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);

  // Real-time system clock (updates every second)
  const [now, setNow] = useState<Date>(() => new Date());

  // Mirror HUD presentation state
  const [hudMode, setHudMode] = useState<MirrorHudMode>('ambient');
  const [lightPreset, setLightPreset] = useState<VanityLightPreset>('daylight');
  const [visibleWidgets, setVisibleWidgets] = useState<Record<MirrorWidgetId, boolean>>({
    clock: true,
    weather: true,
    schedule: true,
    briefing: true,
    wellness: true,
    environment: true,
  });

  // Interactive user state (modifiable via both tap and voice)
  const [schedule, setSchedule] = useState<ScheduleItem[]>(INITIAL_SCHEDULE);
  const [hydrationCups, setHydrationCups] = useState<number>(4);

  // Live webcam mirror optics hook
  const camera = useMirrorCamera();

  // Keep mirror clock ticking smoothly
  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  /**
   * Appends a new reminder item to today's mirror agenda.
   */
  const addScheduleTask = useCallback((title: string) => {
    const timestamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const newItem: ScheduleItem = {
      id: `sch-${Date.now()}`,
      time: timestamp,
      title,
      location: 'Voice / Tap Reminder',
      completed: false,
    };
    setSchedule((prev) => [newItem, ...prev]);
  }, []);

  /**
   * Executes structured UI mutations parsed from natural voice commands,
   * ensuring voice input and tap controls operate on the same state graph.
   */
  const handleVoiceAction = useCallback(
    (action: VoiceCommandAction) => {
      if (action.setHudMode) {
        setHudMode(action.setHudMode);
      }
      if (action.setLightPreset) {
        setLightPreset(action.setLightPreset);
      }
      if (action.toggleWidget) {
        const target = action.toggleWidget;
        setVisibleWidgets((prev) => ({ ...prev, [target]: !prev[target] }));
      }
      if (action.setWidgetVisibility) {
        const { id, visible } = action.setWidgetVisibility;
        setVisibleWidgets((prev) => ({ ...prev, [id]: visible }));
        if (visible) {
          setHudMode((current) => (current === 'clear' ? 'ambient' : current));
        }
      }
      if (action.toggleCameraPrivacy) {
        camera.togglePrivacyShutter();
      }
      if (action.addScheduleTitle) {
        addScheduleTask(action.addScheduleTitle);
      }
    },
    [addScheduleTask, camera]
  );

  // Bidirectional speech recognition + synthesis hook
  const speech = useMirrorSpeech({
    schedule,
    briefings: INITIAL_BRIEFINGS,
    weatherSummary: WEATHER_DATA.spokenSummary,
    onExecuteAction: handleVoiceAction,
  });

  const handleToggleTask = useCallback(
    (id: string) => {
      mirrorAudio.playTap(speech.isMuted);
      setSchedule((prev) =>
        prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
      );
    },
    [speech.isMuted]
  );

  const handleCycleLight = useCallback(() => {
    mirrorAudio.playTap(speech.isMuted);
    setLightPreset((prev) => {
      const nextIndex = (LIGHT_ORDER.indexOf(prev) + 1) % LIGHT_ORDER.length;
      return LIGHT_ORDER[nextIndex];
    });
  }, [speech.isMuted]);

  const handleChangeHudMode = useCallback(
    (mode: MirrorHudMode) => {
      mirrorAudio.playTap(speech.isMuted);
      setHudMode(mode);
    },
    [speech.isMuted]
  );

  const handleToggleWidget = useCallback(
    (id: MirrorWidgetId) => {
      mirrorAudio.playTap(speech.isMuted);
      setVisibleWidgets((prev) => ({ ...prev, [id]: !prev[id] }));
    },
    [speech.isMuted]
  );

  const handleIncrementHydration = useCallback(() => {
    mirrorAudio.playTap(speech.isMuted);
    setHydrationCups((prev) => (prev >= 8 ? 1 : prev + 1));
  }, [speech.isMuted]);

  const handleStartListeningWithChime = useCallback(() => {
    mirrorAudio.playListenStart(speech.isMuted);
    speech.startListening();
  }, [speech]);

  const handleRunQuickCommandWithChime = useCallback(
    (phrase: string) => {
      mirrorAudio.playConfirm(speech.isMuted);
      speech.runSimulatedCommand(phrase);
    },
    [speech]
  );

  // Convenient keyboard shortcuts when not typing in an input field
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        setIsGuideOpen(false);
      } else if (e.key.toLowerCase() === 'h') {
        setIsGuideOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'l') {
        handleCycleLight();
      } else if (e.key.toLowerCase() === 'm') {
        speech.toggleMute();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCycleLight, speech]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black text-white selection:bg-sky-400/30">
      {/* GSAP Optical Calibration Boot Sequence */}
      {isBooting && <OpticalBootOverlay onComplete={() => setIsBooting(false)} />}

      {/* Top-Center Unobtrusive Hardware Telemetry & HCI Spec Trigger */}
      <header className="pointer-events-none fixed inset-x-0 top-5 z-20 flex justify-center px-4">
        <button
          type="button"
          onClick={() => {
            mirrorAudio.playTap(speech.isMuted);
            setIsGuideOpen(true);
          }}
          className="pointer-events-auto flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-black/45 px-3.5 py-1.5 text-[11px] font-medium text-white/70 backdrop-blur-xl transition hover:border-sky-300/40 hover:text-white active:scale-95"
        >
          <Radio
            className={
              camera.status === 'active'
                ? 'h-3 w-3 animate-pulse text-emerald-400'
                : 'h-3 w-3 text-amber-300'
            }
          />
          <span>AetherOS</span>
          <span className="text-white/25">·</span>
          <span className="inline-flex items-center gap-1 text-sky-300/90">
            <Info className="h-3 w-3" />
            HCI &amp; Voice Spec
          </span>
        </button>
      </header>

      {/* Layer 1: Live Webcam Reflection, Vanity Halo Lighting & Tap Ripples */}
      <MirrorSurface
        videoRef={camera.videoRef}
        status={camera.status}
        errorMessage={camera.errorMessage}
        isMirrored={camera.isMirrored}
        brightness={camera.brightness}
        lightPreset={lightPreset}
        onRetryCamera={camera.retryCamera}
        onTogglePrivacy={camera.togglePrivacyShutter}
      />

      {/* Layer 2: Peripheral Glanceable Smart Mirror HUD (Center Kept Clear) */}
      <PeripheralWidgets
        now={now}
        hudMode={hudMode}
        visibleWidgets={visibleWidgets}
        schedule={schedule}
        briefings={INITIAL_BRIEFINGS}
        hydrationCups={hydrationCups}
        onToggleTask={handleToggleTask}
        onAddQuickTask={addScheduleTask}
        onIncrementHydration={handleIncrementHydration}
        onSpeakText={speech.speak}
      />

      {/* Layer 3: Multimodal Tap + Voice Control Dock */}
      <ControlDock
        hudMode={hudMode}
        lightPreset={lightPreset}
        visibleWidgets={visibleWidgets}
        cameraStatus={camera.status}
        isMirrored={camera.isMirrored}
        brightness={camera.brightness}
        voiceStatus={speech.voiceStatus}
        transcript={speech.transcript}
        assistantReply={speech.assistantReply}
        isVoiceSupported={speech.isSupported}
        isMuted={speech.isMuted}
        onChangeHudMode={handleChangeHudMode}
        onCycleLightPreset={handleCycleLight}
        onToggleWidget={handleToggleWidget}
        onToggleMirrorFlip={camera.toggleMirrorFlip}
        onTogglePrivacyShutter={camera.togglePrivacyShutter}
        onChangeBrightness={camera.setBrightness}
        onStartListening={handleStartListeningWithChime}
        onStopListening={speech.stopListening}
        onToggleMute={speech.toggleMute}
        onRunQuickCommand={handleRunQuickCommandWithChime}
      />

      {/* Interactive ICS 2402 HCI Design Rationale & Voice Directory Modal */}
      <HciGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        onTriggerVoiceCommand={handleRunQuickCommandWithChime}
      />
    </main>
  );
}

export default App;