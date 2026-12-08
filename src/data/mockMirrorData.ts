import type { BriefingHeadline, ScheduleItem } from '../types/mirror';

/**
 * Initial daily agenda items displayed on the left peripheral HUD.
 * Users can tap items to mark them complete or add new ones via voice ("Remind me to...").
 */
export const INITIAL_SCHEDULE: ScheduleItem[] = [
  {
    id: 'sch-1',
    time: '09:00',
    title: 'ICS 2402 HCI Studio Review',
    location: 'Lab 4B · Multimodal Demo',
    completed: true,
  },
  {
    id: 'sch-2',
    time: '14:00',
    title: 'Smart Mirror Usability Testing',
    location: 'Innovation Hub',
    completed: false,
  },
  {
    id: 'sch-3',
    time: '16:30',
    title: 'Design Systems Architecture Sync',
    location: 'Google Meet',
    completed: false,
  },
  {
    id: 'sch-4',
    time: '19:00',
    title: 'Evening Run & Stretch Routine',
    location: 'Karura Loop · 5 km',
    completed: false,
  },
];

/**
 * Glanceable morning/afternoon briefing headlines.
 * Tapping cycles headlines or reads them aloud via Web Speech Synthesis.
 */
export const INITIAL_BRIEFINGS: BriefingHeadline[] = [
  {
    id: 'br-1',
    category: 'HCI & Spatial UI',
    headline: 'Ambient computing interfaces shift toward zero-clutter multimodal glass surfaces.',
    readTime: '1 min read',
  },
  {
    id: 'br-2',
    category: 'Nairobi Tech',
    headline: 'Local engineering teams adopt edge AI voice models for low-latency home automation.',
    readTime: '2 min read',
  },
  {
    id: 'br-3',
    category: 'Wellness',
    headline: 'Morning daylight exposure within 30 minutes of waking anchors circadian alertness.',
    readTime: '1 min read',
  },
];

/**
 * Ambient weather telemetry for Nairobi.
 */
export const WEATHER_DATA = {
  location: 'Nairobi, KE',
  temperatureC: 23,
  feelsLikeC: 24,
  condition: 'Partly Cloudy',
  highC: 26,
  lowC: 15,
  humidity: 54,
  windKmh: 14,
  uvIndex: '6 · High',
  spokenSummary:
    'In Nairobi, it is currently 23 degrees Celsius and partly cloudy, with a high of 26 and a low of 15. Humidity is 54 percent with a moderate breeze.',
};

/**
 * Quick voice prompt chips so users (or examiners without a microphone)
 * can trigger real speech parsing & spoken responses with a single tap.
 */
export const QUICK_VOICE_PROMPTS = [
  'What is the weather?',
  'Check my schedule',
  'Read my morning briefing',
  'Turn on warm light',
  'Clear mirror',
  'Show all widgets',
];