import { useCallback, useEffect, useState } from 'react';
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
import { MirrorSurface } from './components/MirrorSurface';
import { PeripheralWidgets } from './components/PeripheralWidgets';
import { ControlDock } from './components/ControlDock';

const LIGHT_ORDER: VanityLightPreset[] = ['off', 'daylight', 'warm', 'studio'];

export function App() {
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

  const handleToggleTask = useCallback((id: string) => {
    setSchedule((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  }, []);

  const handleCycleLight = useCallback(() => {
    setLightPreset((prev) => {
      const nextIndex = (LIGHT_ORDER.indexOf(prev) + 1) % LIGHT_ORDER.length;
      return LIGHT_ORDER[nextIndex];
    });
  }, []);

  const handleToggleWidget = useCallback((id: MirrorWidgetId) => {
    setVisibleWidgets((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleIncrementHydration = useCallback(() => {
    setHydrationCups((prev) => (prev >= 8 ? 1 : prev + 1));
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black text-white selection:bg-sky-400/30">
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
        onChangeHudMode={setHudMode}
        onCycleLightPreset={handleCycleLight}
        onToggleWidget={handleToggleWidget}
        onToggleMirrorFlip={camera.toggleMirrorFlip}
        onTogglePrivacyShutter={camera.togglePrivacyShutter}
        onChangeBrightness={camera.setBrightness}
        onStartListening={speech.startListening}
        onStopListening={speech.stopListening}
        onToggleMute={speech.toggleMute}
        onRunQuickCommand={speech.runSimulatedCommand}
      />
    </main>
  );
}

export default App;