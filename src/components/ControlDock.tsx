import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  CameraOff,
  FlipHorizontal2,
  Layers,
  Mic,
  MicOff,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { CameraStatus } from '../hooks/useMirrorCamera';
import type {
  MirrorHudMode,
  MirrorWidgetId,
  VanityLightPreset,
  VoiceStatus,
} from '../types/mirror';
import { QUICK_VOICE_PROMPTS } from '../data/mockMirrorData';
import { cn } from '../utils/cn';

interface ControlDockProps {
  hudMode: MirrorHudMode;
  lightPreset: VanityLightPreset;
  visibleWidgets: Record<MirrorWidgetId, boolean>;
  cameraStatus: CameraStatus;
  isMirrored: boolean;
  brightness: number;
  voiceStatus: VoiceStatus;
  transcript: string;
  assistantReply: string;
  isVoiceSupported: boolean;
  isMuted: boolean;
  onChangeHudMode: (mode: MirrorHudMode) => void;
  onCycleLightPreset: () => void;
  onToggleWidget: (id: MirrorWidgetId) => void;
  onToggleMirrorFlip: () => void;
  onTogglePrivacyShutter: () => void;
  onChangeBrightness: (value: number) => void;
  onStartListening: () => void;
  onStopListening: () => void;
  onToggleMute: () => void;
  onRunQuickCommand: (phrase: string) => void;
}

const HUD_MODES: { id: MirrorHudMode; label: string }[] = [
  { id: 'ambient', label: 'Ambient' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'clear', label: 'Clear' },
];

const WIDGET_LABELS: { id: MirrorWidgetId; label: string }[] = [
  { id: 'clock', label: 'Clock' },
  { id: 'weather', label: 'Weather' },
  { id: 'schedule', label: 'Agenda' },
  { id: 'briefing', label: 'Briefing' },
  { id: 'wellness', label: 'Wellness' },
  { id: 'environment', label: 'Climate' },
];

const LIGHT_BADGE_COLORS: Record<VanityLightPreset, string> = {
  off: 'bg-white/25',
  daylight: 'bg-sky-200 shadow-[0_0_10px_#bae6fd]',
  warm: 'bg-amber-200 shadow-[0_0_10px_#fde68a]',
  studio: 'bg-white shadow-[0_0_12px_#ffffff]',
};

/**
 * Floating Multimodal Dock:
 * Combines tactile tap controls (HUD density, optics, vanity lighting, widget toggles)
 * with an audio-reactive Voice Orb and live speech caption telemetry.
 */
export function ControlDock({
  hudMode,
  lightPreset,
  visibleWidgets,
  cameraStatus,
  isMirrored,
  brightness,
  voiceStatus,
  transcript,
  assistantReply,
  isVoiceSupported,
  isMuted,
  onChangeHudMode,
  onCycleLightPreset,
  onToggleWidget,
  onToggleMirrorFlip,
  onTogglePrivacyShutter,
  onChangeBrightness,
  onStartListening,
  onStopListening,
  onToggleMute,
  onRunQuickCommand,
}: ControlDockProps) {
  const [activeDrawer, setActiveDrawer] = useState<'none' | 'widgets' | 'optics' | 'voice'>('none');

  const isListening = voiceStatus === 'listening';
  const isSpeaking = voiceStatus === 'speaking';

  const toggleDrawer = (drawer: 'widgets' | 'optics' | 'voice') => {
    setActiveDrawer((prev) => (prev === drawer ? 'none' : drawer));
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex flex-col items-center gap-3 px-4"
    >
      {/* 1. EXPANDABLE GLASS DRAWERS (Widgets / Optics / Quick Voice Commands) */}
      <AnimatePresence>
        {activeDrawer !== 'none' && (
          <motion.div
            key={activeDrawer}
            initial={{ opacity: 0, y: 12, scale: 0.96, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 10, scale: 0.96, filter: 'blur(8px)' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mirror-glass pointer-events-auto w-full max-w-md rounded-3xl p-4"
          >
            {activeDrawer === 'widgets' && (
              <div>
                <p className="mb-2.5 text-[11px] font-semibold tracking-[0.16em] text-white/60 uppercase">
                  Toggle Peripheral Modules
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {WIDGET_LABELS.map((w) => {
                    const enabled = visibleWidgets[w.id];
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => onToggleWidget(w.id)}
                        className={cn(
                          'cursor-pointer rounded-2xl border px-3 py-2 text-xs font-medium transition active:scale-95',
                          enabled
                            ? 'border-sky-300/40 bg-sky-400/15 text-white'
                            : 'border-white/10 bg-white/[0.03] text-white/45 hover:text-white/80'
                        )}
                      >
                        {w.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeDrawer === 'optics' && (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-white/60 uppercase">
                    Mirror Optics Calibration
                  </p>
                  <span className="tabular-nums-strict text-xs text-sky-300">
                    {Math.round(brightness * 100)}%
                  </span>
                </div>

                <div>
                  <label htmlFor="exposure-slider" className="mb-1.5 block text-xs text-white/70">
                    Optical Luminance / Exposure
                  </label>
                  <input
                    id="exposure-slider"
                    type="range"
                    min={0.75}
                    max={1.35}
                    step={0.05}
                    value={brightness}
                    onChange={(e) => onChangeBrightness(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-sky-400"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onToggleMirrorFlip}
                    className={cn(
                      'flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border px-3 py-2 text-xs font-medium transition',
                      isMirrored
                        ? 'border-sky-300/40 bg-sky-400/15 text-white'
                        : 'border-white/10 bg-white/[0.04] text-white/65'
                    )}
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5" />
                    {isMirrored ? 'True Mirror (Flipped)' : 'Camera View'}
                  </button>

                  <button
                    type="button"
                    onClick={onTogglePrivacyShutter}
                    className={cn(
                      'flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border px-3 py-2 text-xs font-medium transition',
                      cameraStatus === 'paused'
                        ? 'border-amber-300/40 bg-amber-400/15 text-amber-200'
                        : 'border-white/10 bg-white/[0.04] text-white/75 hover:bg-white/10'
                    )}
                  >
                    {cameraStatus === 'paused' ? (
                      <>
                        <Camera className="h-3.5 w-3.5" />
                        Resume Optics
                      </>
                    ) : (
                      <>
                        <CameraOff className="h-3.5 w-3.5" />
                        Privacy Shutter
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {activeDrawer === 'voice' && (
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-white/60 uppercase">
                    Tap or Speak a Command
                  </p>
                  <span className="text-[10px] text-white/45">
                    {isVoiceSupported ? 'Mic Ready' : 'Tap Simulation Mode'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_VOICE_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => onRunQuickCommand(prompt)}
                      className="cursor-pointer rounded-full border border-white/12 bg-white/[0.06] px-3 py-1.5 text-xs text-white/85 transition hover:border-sky-300/40 hover:bg-sky-400/15 active:scale-95"
                    >
                      &ldquo;{prompt}&rdquo;
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. LIVE VOICE TRANSCRIPT / ASSISTANT SPEECH CAPTION */}
      <motion.div
        layout
        className="pointer-events-auto flex max-w-lg items-center gap-2.5 rounded-full border border-white/10 bg-black/55 px-4 py-1.5 backdrop-blur-xl"
      >
        <span
          className={cn(
            'h-2 w-2 shrink-0 rounded-full transition-colors',
            isListening && 'animate-ping bg-rose-400',
            isSpeaking && 'animate-pulse bg-sky-400',
            !isListening && !isSpeaking && 'bg-white/35'
          )}
        />
        <p className="truncate text-xs text-white/80">
          {isListening
            ? transcript || 'Listening... speak your command'
            : assistantReply}
        </p>
      </motion.div>

      {/* 3. PRIMARY MULTIMODAL CONTROL PILL */}
      <div className="mirror-glass pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-full px-2.5 py-2 sm:gap-2 sm:px-3">
        {/* HUD Density Switcher with Shared-Element Motion Indicator */}
        <div className="flex items-center rounded-full bg-white/[0.05] p-1">
          {HUD_MODES.map((mode) => {
            const active = hudMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChangeHudMode(mode.id)}
                className={cn(
                  'relative cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition',
                  active ? 'text-black' : 'text-white/65 hover:text-white'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="active-hud-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-white"
                  />
                )}
                {mode.label}
              </button>
            );
          })}
        </div>

        <div className="hidden h-5 w-px bg-white/12 sm:block" />

        {/* Vanity Ring-Light Cycler */}
        <button
          type="button"
          onClick={onCycleLightPreset}
          title={`Vanity Light: ${lightPreset}`}
          className="flex cursor-pointer items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-2 text-xs font-medium text-white/85 transition hover:bg-white/12 active:scale-95"
        >
          <Sun className="h-3.5 w-3.5 text-amber-200" />
          <span className="hidden capitalize sm:inline">{lightPreset}</span>
          <span className={cn('h-2 w-2 rounded-full', LIGHT_BADGE_COLORS[lightPreset])} />
        </button>

        {/* CENTRAL VOICE ORB (Bidirectional Speech Input / Output Trigger) */}
        <button
          type="button"
          onClick={isListening ? onStopListening : onStartListening}
          disabled={!isVoiceSupported}
          title={
            isVoiceSupported
              ? isListening
                ? 'Stop listening'
                : 'Tap to speak to mirror'
              : 'Speech recognition not supported in this browser (use Quick Commands)'
          }
          className={cn(
            'relative mx-1 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full transition active:scale-90 disabled:cursor-not-allowed disabled:opacity-45',
            isListening
              ? 'bg-rose-500 text-white shadow-[0_0_28px_rgba(244,63,94,0.75)]'
              : isSpeaking
                ? 'bg-sky-400 text-black shadow-[0_0_28px_rgba(56,189,248,0.75)]'
                : 'bg-white text-black shadow-[0_0_22px_rgba(255,255,255,0.3)] hover:bg-sky-50'
          )}
        >
          {(isListening || isSpeaking) && (
            <motion.span
              animate={{ scale: [1, 1.45, 1], opacity: [0.65, 0, 0.65] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              className={cn(
                'absolute inset-0 rounded-full border-2',
                isListening ? 'border-rose-300' : 'border-sky-300'
              )}
            />
          )}
          {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </button>

        {/* Quick Voice Commands Drawer */}
        <button
          type="button"
          onClick={() => toggleDrawer('voice')}
          title="Voice command presets"
          className={cn(
            'flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition active:scale-90',
            activeDrawer === 'voice'
              ? 'bg-sky-400/25 text-sky-200'
              : 'bg-white/[0.06] text-white/80 hover:bg-white/12'
          )}
        >
          <Sparkles className="h-4 w-4" />
        </button>

        {/* Widget Visibility Drawer */}
        <button
          type="button"
          onClick={() => toggleDrawer('widgets')}
          title="Configure HUD widgets"
          className={cn(
            'flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition active:scale-90',
            activeDrawer === 'widgets'
              ? 'bg-sky-400/25 text-sky-200'
              : 'bg-white/[0.06] text-white/80 hover:bg-white/12'
          )}
        >
          <Layers className="h-4 w-4" />
        </button>

        {/* Camera & Exposure Optics Drawer */}
        <button
          type="button"
          onClick={() => toggleDrawer('optics')}
          title="Camera & optical settings"
          className={cn(
            'flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition active:scale-90',
            activeDrawer === 'optics'
              ? 'bg-sky-400/25 text-sky-200'
              : 'bg-white/[0.06] text-white/80 hover:bg-white/12'
          )}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>

        {/* Speech Output Mute Toggle */}
        <button
          type="button"
          onClick={onToggleMute}
          title={isMuted ? 'Unmute mirror voice output' : 'Mute mirror voice output'}
          className={cn(
            'flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition active:scale-90',
            isMuted
              ? 'bg-amber-400/20 text-amber-200'
              : 'bg-white/[0.06] text-white/80 hover:bg-white/12'
          )}
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}