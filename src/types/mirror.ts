/**
 * Identifiers for the peripheral information modules displayed on the smart mirror.
 * Positioned along screen edges to keep the central reflection zone unobstructed.
 */
export type MirrorWidgetId =
  | 'clock'
  | 'weather'
  | 'schedule'
  | 'wellness'
  | 'briefing'
  | 'environment';

/**
 * Display density modes — a critical HCI consideration for smart mirrors:
 * - 'ambient': Full peripheral HUD widgets visible around the edges.
 * - 'minimal': Only essential time & weather remain in the top corners.
 * - 'clear':   All widgets hidden so 100% of the glass acts as a pure mirror.
 */
export type MirrorHudMode = 'ambient' | 'minimal' | 'clear';

/**
 * Simulated LED vanity edge-lighting presets around the mirror frame.
 */
export type VanityLightPreset = 'off' | 'daylight' | 'warm' | 'studio';

/**
 * Tracks the current state of the multimodal voice assistant.
 */
export type VoiceStatus = 'idle' | 'listening' | 'processing' | 'speaking' | 'unsupported';

/**
 * Represents a daily schedule / reminder item on the mirror HUD.
 */
export interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  location: string;
  completed: boolean;
}

/**
 * Represents a top-level news / morning briefing headline.
 */
export interface BriefingHeadline {
  id: string;
  category: string;
  headline: string;
  readTime: string;
}

/**
 * Structured action returned by the voice command parser so voice input
 * can directly control the same UI states as tap-based controls.
 */
export interface VoiceCommandAction {
  spokenReply: string;
  toggleWidget?: MirrorWidgetId;
  setWidgetVisibility?: { id: MirrorWidgetId; visible: boolean };
  setHudMode?: MirrorHudMode;
  setLightPreset?: VanityLightPreset;
  toggleCameraPrivacy?: boolean;
  addScheduleTitle?: string;
}