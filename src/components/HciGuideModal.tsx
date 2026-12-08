import { AnimatePresence, motion } from 'motion/react';
import { Eye, Layers, Mic, ShieldCheck, Sparkles, X } from 'lucide-react';

interface HciGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTriggerVoiceCommand: (phrase: string) => void;
}

const HCI_PRINCIPLES = [
  {
    icon: Eye,
    title: 'Two-Way Dielectric Optics',
    detail:
      'Pure #000000 black transmits 100% reflection through mirror glass, while high-luminance white typography floats cleanly with a soft peripheral contrast vignette.',
  },
  {
    icon: Layers,
    title: 'Center-Clear Peripheral Ergonomics',
    detail:
      'All glanceable modules anchor to the left and right edges, leaving the central 45% unobstructed for natural grooming and posture alignment.',
  },
  {
    icon: Mic,
    title: 'Multimodal Equivalence',
    detail:
      'Every primary action (lighting, HUD density, schedule reminders, briefings) is symmetrically controllable via direct capacitive tap OR natural voice commands.',
  },
  {
    icon: ShieldCheck,
    title: 'Privacy-by-Design Hardware Shutter',
    detail:
      'Includes an instant camera track kill-switch that powers down the webcam sensor LED and transitions smoothly into Obsidian Glass simulation mode.',
  },
];

const VOICE_COMMAND_GROUPS = [
  {
    category: 'Smart Routines & Briefings',
    commands: [
      'Start my morning routine',
      'What is the weather?',
      'Check my schedule',
      'Read my morning briefing',
      'Check my wellness vitals',
    ],
  },
  {
    category: 'Hands-Free Task Creation',
    commands: ['Remind me to submit ICS 2402 CAT', 'Remind me to drink water'],
  },
  {
    category: 'Mirror Optics & Lighting',
    commands: [
      'Turn on warm light',
      'Turn on daylight',
      'Turn on studio light',
      'Clear mirror',
      'Show all widgets',
    ],
  },
];

/**
 * Interactive HCI Design Specification & Live Voice Command Directory.
 */
export function HciGuideModal({
  isOpen,
  onClose,
  onTriggerVoiceCommand,
}: HciGuideModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 12, scale: 0.96, filter: 'blur(10px)' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="mirror-glass max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-sky-300 uppercase">
                  ICS 2402 · Human-Computer Interaction
                </p>
                <h2 className="mt-1 text-2xl font-light tracking-tight text-white">
                  AetherOS Smart Mirror Architecture
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close HCI guide"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/[0.08] text-white/75 transition hover:bg-white/20 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 4 Core HCI Design Considerations */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {HCI_PRINCIPLES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <div className="flex items-center gap-2 text-sky-300">
                      <Icon className="h-4 w-4" />
                      <h3 className="text-xs font-semibold tracking-wide text-white">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-white/60">{item.detail}</p>
                  </div>
                );
              })}
            </div>

            {/* Interactive Voice Command Directory */}
            <div className="mt-6 border-t border-white/10 pt-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-sky-300" />
                  <h3 className="text-xs font-semibold tracking-[0.16em] text-white/80 uppercase">
                    Supported Voice Commands (Click Any to Test Live)
                  </h3>
                </div>
              </div>

              <div className="space-y-4">
                {VOICE_COMMAND_GROUPS.map((group) => (
                  <div key={group.category}>
                    <p className="mb-2 text-[11px] font-medium text-white/45">{group.category}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {group.commands.map((cmd) => (
                        <button
                          key={cmd}
                          type="button"
                          onClick={() => {
                            onClose();
                            onTriggerVoiceCommand(cmd);
                          }}
                          className="cursor-pointer rounded-full border border-white/12 bg-white/[0.06] px-3 py-1.5 text-xs text-white/90 transition hover:border-sky-300/50 hover:bg-sky-400/20 active:scale-95"
                        >
                          &ldquo;{cmd}&rdquo;
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Keyboard Shortcuts Footer */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[11px] text-white/45">
              <span>Shortcuts: [L] Cycle Vanity Light · [M] Mute Voice · [H] Toggle Spec</span>
              <span>Built by Felix Wainaina</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}