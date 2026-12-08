import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface OpticalBootOverlayProps {
  onComplete: () => void;
}

/**
 * GSAP-orchestrated hardware wake-up & optical sensor calibration sequence.
 * Runs strictly once on mount and cleans up all timelines via gsap.context().
 */
export function OpticalBootOverlay({ onComplete }: OpticalBootOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onCompleteRef = useRef(onComplete);

  // Keep latest callback without re-triggering the mount animation
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          onCompleteRef.current();
        },
      });

      // 1. Optical laser scanline sweeps vertically down the glass
      tl.fromTo(
        '.boot-scanline',
        { top: '0%', opacity: 0 },
        { top: '100%', opacity: 0.85, duration: 1.15, ease: 'power2.inOut' }
      )
        // 2. Center reticle & AetherOS wordmark materialize crisply
        .fromTo(
          '.boot-reticle',
          { scale: 0.84, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.55, ease: 'power3.out' },
          '-=0.75'
        )
        // 3. Staggered sensor readiness telemetry (Optics, Voice, Capacitive Glass)
        .fromTo(
          '.boot-sensor-pill',
          { y: 8, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.35, stagger: 0.1, ease: 'power2.out' },
          '-=0.25'
        )
        // 4. Hold briefly so user can read calibration state, then dissolve smoothly
        .to(containerRef.current, {
          opacity: 0,
          filter: 'blur(12px)',
          duration: 0.55,
          delay: 0.45,
          ease: 'power2.inOut',
        });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 backdrop-blur-2xl"
    >
      {/* Sweeping dielectric optical calibration beam */}
      <div className="boot-scanline pointer-events-none absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400 to-transparent shadow-[0_0_24px_#38bdf8]" />

      {/* Center Precision Optical Reticle */}
      <div className="boot-reticle flex flex-col items-center text-center">
        <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/[0.03]">
          <div className="h-9 w-9 rounded-full border border-sky-400/60" />
          <span className="absolute h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_12px_#38bdf8]" />
        </div>

        <p className="text-[11px] font-semibold tracking-[0.28em] text-sky-300/85 uppercase">
          AetherOS Optical Surface
        </p>
        <h1 className="mt-1.5 text-3xl font-extralight tracking-tight text-white sm:text-4xl">
          Calibrating Multimodal Sensors
        </h1>

        {/* Hardware Subsystem Status Pills */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {['Optics · 60fps', 'Web Speech · Ready', 'Capacitive Glass · Active'].map((label) => (
            <span
              key={label}
              className="boot-sensor-pill rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-[11px] font-medium text-white/75"
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Instant Skip Control for Rapid Testing */}
      <button
        type="button"
        onClick={onComplete}
        className="absolute bottom-8 cursor-pointer rounded-full border border-white/12 bg-white/[0.05] px-4 py-1.5 text-xs text-white/55 transition hover:border-white/30 hover:text-white"
      >
        Skip Calibration
      </button>
    </div>
  );
}