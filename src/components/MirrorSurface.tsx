import { useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CameraOff, RefreshCw, ShieldAlert } from 'lucide-react';
import type { CameraStatus } from '../hooks/useMirrorCamera';
import type { VanityLightPreset } from '../types/mirror';
import { cn } from '../utils/cn';

interface TapRipple {
  id: number;
  x: number;
  y: number;
}

interface MirrorSurfaceProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  status: CameraStatus;
  errorMessage: string | null;
  isMirrored: boolean;
  brightness: number;
  lightPreset: VanityLightPreset;
  onRetryCamera: () => void;
  onTogglePrivacy: () => void;
}

/**
 * Optical ring-light glow styles simulating integrated LED strips
 * embedded behind the frosted bezel of a luxury smart mirror.
 */
const LIGHT_PRESET_STYLES: Record<VanityLightPreset, string> = {
  off: 'shadow-none border-white/[0.06]',
  daylight:
    'border-sky-100/75 shadow-[inset_0_0_95px_rgba(224,242,254,0.48),inset_0_0_24px_rgba(255,255,255,0.65)]',
  warm:
    'border-amber-200/75 shadow-[inset_0_0_105px_rgba(253,230,138,0.46),inset_0_0_26px_rgba(255,237,213,0.62)]',
  studio:
    'border-white/90 shadow-[inset_0_0_130px_rgba(255,255,255,0.58),inset_0_0_32px_rgba(255,255,255,0.85)]',
};

/**
 * Full-bleed reflective mirror layer with live webcam optics,
 * vanity edge-lighting, and capacitive tap-ripple feedback.
 */
export function MirrorSurface({
  videoRef,
  status,
  errorMessage,
  isMirrored,
  brightness,
  lightPreset,
  onRetryCamera,
  onTogglePrivacy,
}: MirrorSurfaceProps) {
  const [ripples, setRipples] = useState<TapRipple[]>([]);

  /**
   * Emits a subtle optical refraction ripple wherever the user taps the mirror glass.
   */
  const handleGlassTap = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const newRipple: TapRipple = {
      id: Date.now() + Math.random(),
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    setRipples((prev) => [...prev.slice(-4), newRipple]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
    }, 850);
  };

  return (
    <div
      onClick={handleGlassTap}
      className="fixed inset-0 z-0 overflow-hidden bg-black"
      aria-label="Interactive smart mirror reflective surface"
    >
      {/* 1. LIVE MIRRORED WEBCAM STREAM */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          filter: `brightness(${brightness}) contrast(1.04) saturate(1.03)`,
        }}
        className={cn(
          'h-full w-full object-cover transition-opacity duration-700',
          isMirrored && '-scale-x-100',
          status === 'active' ? 'opacity-100' : 'opacity-0'
        )}
      />

      {/* 2. SIMULATED OBSIDIAN GLASS FALLBACK (When camera is paused, denied, or unavailable) */}
      <AnimatePresence>
        {status !== 'active' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_38%,#141820_0%,#050608_55%,#000000_100%)]"
          >
            {/* Subtle ambient caustic reflection glow */}
            <div className="pointer-events-none absolute h-[480px] w-[480px] rounded-full bg-sky-400/[0.05] blur-[120px]" />

            {status === 'initializing' ? (
              <div className="flex flex-col items-center gap-3 text-center">
                <div className="h-10 w-10 animate-spin rounded-full border border-white/15 border-t-sky-400" />
                <p className="text-xs font-medium tracking-[0.22em] text-white/55 uppercase">
                  Calibrating Mirror Optics
                </p>
              </div>
            ) : (
              <div
                onClick={(e) => e.stopPropagation()}
                className="mirror-glass z-10 flex max-w-sm flex-col items-center rounded-3xl px-7 py-6 text-center"
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.06] text-white/80">
                  {status === 'paused' ? (
                    <CameraOff className="h-5 w-5" />
                  ) : (
                    <ShieldAlert className="h-5 w-5 text-amber-300" />
                  )}
                </div>

                <h2 className="text-base font-medium tracking-tight text-white">
                  {status === 'paused' ? 'Privacy Shutter Active' : 'Ambient Glass Mode'}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-white/55">
                  {status === 'paused'
                    ? 'The hardware camera sensor is powered off. Tap below to restore your live reflection.'
                    : errorMessage || 'All tap and voice smart mirror features remain fully operational.'}
                </p>

                <button
                  type="button"
                  onClick={status === 'paused' ? onTogglePrivacy : onRetryCamera}
                  className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-black transition hover:bg-white/90 active:scale-95"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {status === 'paused' ? 'Resume Reflection' : 'Retry Camera'}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. PERIPHERAL CONTRAST VIGNETTE & DIELECTRIC GLASS SHEEN */}
      <div className="mirror-vignette pointer-events-none absolute inset-0" />
      <div className="mirror-sheen pointer-events-none absolute inset-0" />

      {/* 4. CAPACITIVE GLASS TAP RIPPLES */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <AnimatePresence>
          {ripples.map((ripple) => (
            <motion.span
              key={ripple.id}
              initial={{ opacity: 0.55, scale: 0.15 }}
              animate={{ opacity: 0, scale: 2.6 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              style={{ left: ripple.x - 48, top: ripple.y - 48 }}
              className="absolute h-24 w-24 rounded-full border border-white/40 bg-white/[0.06] blur-[1px]"
            />
          ))}
        </AnimatePresence>
      </div>

      {/* 5. SIMULATED LED VANITY RING-LIGHT FRAME */}
      <div
        className={cn(
          'pointer-events-none absolute inset-3 rounded-[28px] border transition-all duration-700 sm:inset-4 sm:rounded-[34px]',
          LIGHT_PRESET_STYLES[lightPreset]
        )}
      />
    </div>
  );
}