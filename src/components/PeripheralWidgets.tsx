import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  Check,
  Circle,
  CloudSun,
  Droplets,
  GlassWater,
  Heart,
  Moon,
  Newspaper,
  Plus,
  Sparkles,
  Thermometer,
  Volume2,
  Wind,
} from 'lucide-react';
import type {
  BriefingHeadline,
  MirrorHudMode,
  MirrorWidgetId,
  ScheduleItem,
} from '../types/mirror';
import { WEATHER_DATA } from '../data/mockMirrorData';
import { MirrorWidgetCard } from './MirrorWidgetCard';
import { cn } from '../utils/cn';

interface PeripheralWidgetsProps {
  now: Date;
  hudMode: MirrorHudMode;
  visibleWidgets: Record<MirrorWidgetId, boolean>;
  schedule: ScheduleItem[];
  briefings: BriefingHeadline[];
  hydrationCups: number;
  onToggleTask: (id: string) => void;
  onAddQuickTask: (title: string) => void;
  onIncrementHydration: () => void;
  onSpeakText: (text: string) => void;
}

/**
 * Returns a time-aware natural greeting for the mirror header.
 */
function getGreeting(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Peripheral HUD Layout:
 * Anchors glanceable widgets along the left and right edges, preserving a
 * completely unobstructed central viewport for the user's reflection.
 */
export function PeripheralWidgets({
  now,
  hudMode,
  visibleWidgets,
  schedule,
  briefings,
  hydrationCups,
  onToggleTask,
  onAddQuickTask,
  onIncrementHydration,
  onSpeakText,
}: PeripheralWidgetsProps) {
  const [briefingIndex, setBriefingIndex] = useState(0);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');

  const showClock = hudMode !== 'clear' && visibleWidgets.clock;
  const showWeather = hudMode !== 'clear' && visibleWidgets.weather;
  const showSchedule = hudMode === 'ambient' && visibleWidgets.schedule;
  const showBriefing = hudMode === 'ambient' && visibleWidgets.briefing;
  const showWellness = hudMode === 'ambient' && visibleWidgets.wellness;
  const showEnvironment = hudMode === 'ambient' && visibleWidgets.environment;

  const hours = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const seconds = now.toLocaleTimeString([], { second: '2-digit' }).padStart(2, '0');
  const dateLabel = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const currentBriefing = briefings[briefingIndex % briefings.length];
  const pendingCount = schedule.filter((item) => !item.completed).length;

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTaskText.trim();
    if (!cleaned) return;
    onAddQuickTask(cleaned);
    setNewTaskText('');
    setIsAddingTask(false);
  };

  return (
    <div className="pointer-events-none relative z-10 grid h-full w-full grid-cols-1 justify-between gap-4 p-6 pb-28 sm:p-9 sm:pb-32 lg:grid-cols-[310px_1fr_310px]">
      {/* ====================================================================
          LEFT PERIPHERAL COLUMN: Time, Daily Agenda & Morning Briefing
         ==================================================================== */}
      <div className="flex flex-col gap-4">
        <AnimatePresence mode="popLayout">
          {/* 1. CLOCK & AMBIENT GREETING */}
          {showClock && (
            <motion.section
              key="widget-clock"
              layout
              initial={{ opacity: 0, y: -12, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(10px)' }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto px-1 pt-1"
            >
              <div className="flex items-baseline gap-2">
                <span className="tabular-nums-strict text-6xl font-extralight tracking-tighter text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] sm:text-7xl">
                  {hours}
                </span>
                <span className="tabular-nums-strict text-lg font-light text-sky-300/80">
                  {seconds}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium tracking-wide text-white/85 drop-shadow">
                {dateLabel}
              </p>
              <p className="mt-0.5 text-xs tracking-wide text-white/55">
                {getGreeting(now.getHours())}, Felix · AetherOS Ready
              </p>
            </motion.section>
          )}

          {/* 2. INTERACTIVE SCHEDULE / TASKS */}
          {showSchedule && (
            <MirrorWidgetCard key="widget-schedule" delay={0.05}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-sky-300" />
                  <h2 className="text-xs font-semibold tracking-[0.16em] text-white/75 uppercase">
                    Today&apos;s Agenda
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[11px] font-medium text-white/75">
                    {pendingCount} left
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsAddingTask((prev) => !prev)}
                    title="Add quick mirror task"
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/[0.08] text-white/80 transition hover:bg-white/20 active:scale-90"
                  >
                    <Plus className={cn('h-3.5 w-3.5 transition-transform', isAddingTask && 'rotate-45')} />
                  </button>
                </div>
              </div>

              {/* Inline Tap-to-Add Quick Task Input */}
              <AnimatePresence>
                {isAddingTask && (
                  <motion.form
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    onSubmit={handleTaskSubmit}
                    className="mb-3 overflow-hidden"
                  >
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        placeholder="Add reminder..."
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-white placeholder:text-white/35 focus:border-sky-400/70 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="cursor-pointer rounded-xl bg-sky-400/90 px-3 py-1.5 text-xs font-medium text-black transition hover:bg-sky-300"
                      >
                        Add
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              <ul className="space-y-2">
                {schedule.slice(0, 4).map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onToggleTask(item.id)}
                      className="group flex w-full cursor-pointer items-start gap-2.5 rounded-2xl p-2 text-left transition hover:bg-white/[0.06] active:scale-[0.98]"
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition',
                          item.completed
                            ? 'border-sky-400 bg-sky-400/20 text-sky-300'
                            : 'border-white/30 text-transparent group-hover:border-white/60'
                        )}
                      >
                        {item.completed ? (
                          <Check className="h-2.5 w-2.5" />
                        ) : (
                          <Circle className="h-2.5 w-2.5" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            'truncate text-xs font-medium transition',
                            item.completed ? 'text-white/35 line-through' : 'text-white/95'
                          )}
                        >
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-white/45">
                          <span className="tabular-nums-strict text-white/65">{item.time}</span> ·{' '}
                          {item.location}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </MirrorWidgetCard>
          )}

          {/* 3. MORNING BRIEFING (TAP TO CYCLE OR SPEAK ALOUD) */}
          {showBriefing && currentBriefing && (
            <MirrorWidgetCard key="widget-briefing" delay={0.1}>
              <div className="mb-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Newspaper className="h-4 w-4 text-sky-300" />
                  <h2 className="text-xs font-semibold tracking-[0.16em] text-white/75 uppercase">
                    Briefing
                  </h2>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSpeakText(currentBriefing.headline)}
                    title="Read briefing aloud"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/[0.08] text-white/80 transition hover:bg-sky-400/20 hover:text-sky-300 active:scale-90"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setBriefingIndex((prev) => (prev + 1) % briefings.length)}
                    className="cursor-pointer rounded-full bg-white/[0.08] px-2.5 py-1 text-[11px] font-medium text-white/75 transition hover:bg-white/15"
                  >
                    Next
                  </button>
                </div>
              </div>

              <span className="inline-block rounded-full bg-sky-400/15 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-sky-300 uppercase">
                {currentBriefing.category}
              </span>
              <p className="mt-2 text-xs leading-relaxed text-white/85">
                {currentBriefing.headline}
              </p>
              <div className="mt-2.5 flex items-center justify-between text-[11px] text-white/40">
                <span>{currentBriefing.readTime}</span>
                <span>
                  {(briefingIndex % briefings.length) + 1} / {briefings.length}
                </span>
              </div>
            </MirrorWidgetCard>
          )}
        </AnimatePresence>
      </div>

      {/* ====================================================================
          CENTER REFLECTION ZONE (Strictly Clear for Mirror HCI Ergonomics)
         ==================================================================== */}
      <div className="pointer-events-none hidden lg:block" aria-hidden="true" />

      {/* ====================================================================
          RIGHT PERIPHERAL COLUMN: Weather, Wellness Vitals & Smart Home
         ==================================================================== */}
      <div className="flex flex-col gap-4">
        <AnimatePresence mode="popLayout">
          {/* 4. ATMOSPHERIC WEATHER */}
          {showWeather && (
            <MirrorWidgetCard key="widget-weather" delay={0.04}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium tracking-wide text-white/60">
                    {WEATHER_DATA.location}
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="tabular-nums-strict text-5xl font-extralight tracking-tight text-white">
                      {WEATHER_DATA.temperatureC}°
                    </span>
                    <span className="text-xs text-white/65">{WEATHER_DATA.condition}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSpeakText(WEATHER_DATA.spokenSummary)}
                  title="Tap for spoken weather report"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl bg-sky-400/12 text-sky-300 transition hover:bg-sky-400/20 active:scale-95"
                >
                  <CloudSun className="h-6 w-6" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-[11px]">
                <div className="flex items-center gap-1.5 text-white/70">
                  <Droplets className="h-3.5 w-3.5 text-sky-300/80" />
                  <span>{WEATHER_DATA.humidity}%</span>
                </div>
                <div className="flex items-center gap-1.5 text-white/70">
                  <Wind className="h-3.5 w-3.5 text-sky-300/80" />
                  <span>{WEATHER_DATA.windKmh} km/h</span>
                </div>
                <div className="text-right text-white/55">
                  H:{WEATHER_DATA.highC}° L:{WEATHER_DATA.lowC}°
                </div>
              </div>
            </MirrorWidgetCard>
          )}

          {/* 5. PERSONAL WELLNESS & INTERACTIVE HYDRATION */}
          {showWellness && (
            <MirrorWidgetCard key="widget-wellness" delay={0.08}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-emerald-300" />
                  <h2 className="text-xs font-semibold tracking-[0.16em] text-white/75 uppercase">
                    Wellness
                  </h2>
                </div>
                <span className="text-[11px] font-medium text-emerald-300/90">Optimal</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-white/[0.04] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-white/50">
                    <Moon className="h-3.5 w-3.5 text-indigo-300" />
                    <span>Sleep</span>
                  </div>
                  <p className="tabular-nums-strict mt-1 text-lg font-light text-white">7h 40m</p>
                  <p className="text-[10px] text-white/40">91% recovery</p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-white/50">
                    <Heart className="h-3.5 w-3.5 text-rose-300" />
                    <span>Resting HR</span>
                  </div>
                  <p className="tabular-nums-strict mt-1 text-lg font-light text-white">
                    68 <span className="text-xs text-white/50">bpm</span>
                  </p>
                  <p className="text-[10px] text-white/40">Calm baseline</p>
                </div>
              </div>

              {/* Interactive Tap-to-Log Hydration Bar */}
              <button
                type="button"
                onClick={onIncrementHydration}
                className="mt-2.5 flex w-full cursor-pointer items-center justify-between rounded-2xl bg-white/[0.05] px-3.5 py-2.5 transition hover:bg-white/[0.09] active:scale-[0.98]"
              >
                <div className="flex items-center gap-2">
                  <GlassWater className="h-4 w-4 text-sky-300" />
                  <div className="text-left">
                    <p className="text-xs font-medium text-white/90">Hydration</p>
                    <p className="text-[10px] text-white/45">Tap to log +250 ml</p>
                  </div>
                </div>
                <span className="tabular-nums-strict rounded-full bg-sky-400/15 px-2.5 py-1 text-xs font-medium text-sky-300">
                  {hydrationCups} / 8 cups
                </span>
              </button>
            </MirrorWidgetCard>
          )}

          {/* 6. SMART HOME AMBIENT ENVIRONMENT */}
          {showEnvironment && (
            <MirrorWidgetCard key="widget-environment" delay={0.12}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Thermometer className="h-4 w-4 text-amber-300" />
                  <h2 className="text-xs font-semibold tracking-[0.16em] text-white/75 uppercase">
                    Room Climate
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  AQI 22 · Pure
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div>
                  <p className="text-white/45">Indoor Temp</p>
                  <p className="tabular-nums-strict mt-0.5 text-base font-medium text-white">
                    21.5°C
                  </p>
                </div>
                <div className="h-7 w-px bg-white/10" />
                <div>
                  <p className="text-white/45">Humidity</p>
                  <p className="tabular-nums-strict mt-0.5 text-base font-medium text-white">48%</p>
                </div>
                <div className="h-7 w-px bg-white/10" />
                <div className="text-right">
                  <p className="text-white/45">UV Index</p>
                  <p className="mt-0.5 text-base font-medium text-amber-200">
                    {WEATHER_DATA.uvIndex}
                  </p>
                </div>
              </div>
            </MirrorWidgetCard>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}