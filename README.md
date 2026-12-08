# AetherOS — Multimodal Smart Mirror Simulation

> **ICS 2402: Human-Computer Interaction** · Designed & engineered by **Felix Wainaina**

**AetherOS** is an interactive smart mirror simulation built with **React**, **TypeScript**, **Tailwind CSS v4**, **Motion**, **GSAP**, and native browser **MediaDevices + Web Speech APIs**. It models the optical physics, peripheral ergonomics, and multimodal input/output patterns of a residential two-way dielectric smart mirror.

---

## Core Multimodal Capabilities

1. **Real-Time Optical Mirror Reflection (`getUserMedia`)**
   - Streams front-facing HD video with true horizontal mirror inversion (`scaleX(-1)`), exposure/luminance calibration, and a privacy-by-design hardware shutter toggle.
   - Automatically transitions to an ambient Obsidian Glass simulation if a webcam is unavailable or paused.

2. **Peripheral Smart Mirror Information Architecture**
   - Keeps the central 45% viewport completely unobstructed for grooming and posture alignment.
   - Anchors glanceable telemetry along the outer edges: **Time & Date**, **Daily Agenda**, **Morning Briefing**, **Atmospheric Weather**, **Personal Wellness & Hydration**, and **Room Climate**.
   - Supports three tap- or voice-controlled HUD density modes: `Ambient`, `Minimal`, and `Clear`.

3. **Capacitive Tap-Based Interaction**
   - Direct glass tap refraction ripples, interactive task completion & quick-add reminders, hydration logging, vanity LED ring-light presets (`Off`, `Daylight`, `Warm`, `Studio`), and synthesized Web Audio spatial earcons.

4. **Bidirectional Speech Interaction (`SpeechRecognition` + `SpeechSynthesis`)**
   - Hands-free voice commands with real-time transcript captions and natural spoken audio responses (including a one-phrase *"Start my morning routine"* briefing).

---

## Supported Voice Commands

| Category | Example Spoken Phrases |
| :--- | :--- |
| **Daily Routines** | *"Start my morning routine"*, *"What is the weather?"*, *"Check my schedule"* |
| **Briefings & Vitals** | *"Read my morning briefing"*, *"Check my wellness vitals"*, *"What time is it?"* |
| **Task Creation** | *"Remind me to submit ICS 2402 CAT"* |
| **Vanity Lighting** | *"Turn on warm light"*, *"Turn on daylight"*, *"Turn on studio light"*, *"Lights off"* |
| **HUD & Privacy** | *"Clear mirror"*, *"Minimal mode"*, *"Show all widgets"*, *"Camera off"* |

---

## Local Development

```bash
git clone [https://github.com/Felix-wainaina/aether-mirror.git](https://github.com/Felix-wainaina/aether-mirror.git)
cd aether-mirror
npm install
npm run dev