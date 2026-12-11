# MindfulMe — Mental Wellness Companion

A mobile-first mental wellness companion built with **React Native, Expo and TypeScript**. The app brings together mood check-ins, journaling, breathing exercises and personal mood-history views in one interface.

> **Project status:** Prototype. The current mood-scan flow uses simulated emotion labels and a questionnaire-based score. It does not currently run a trained emotion-recognition or clinical stress-detection model. This project is for reflection and wellness support, not diagnosis or treatment.

## Features

- **Mood check-in:** A guided check-in flow with a simulated scan result and self-reported responses.
- **Mood history:** Stores check-in records locally and presents mood trends.
- **Private journaling:** Create and revisit journal entries stored on the device.
- **Breathing exercise:** Guided breathing interface for short relaxation sessions.
- **Analytics and profile screens:** Review saved activity and app preferences.
- **Camera integration:** Expo Camera is included in the application dependencies for the scan experience.

## Tech stack

| Area | Technologies |
|---|---|
| Mobile application | React Native, Expo SDK 53 |
| Language | TypeScript |
| Navigation | Expo Router, React Navigation |
| Local persistence | AsyncStorage |
| Device capabilities | Expo Camera |
| UI and graphics | React Native SVG, Expo Linear Gradient, Lucide React Native |
| Tooling | Node.js, npm, ESLint |

## Getting started

### Prerequisites

- Node.js (LTS recommended)
- npm
- Expo Go on a compatible mobile device, or an Android/iOS development environment

### Install and run

```bash
git clone https://github.com/Zeenath02/AI-Powered-Mental-Wellness-Companion.git
cd AI-Powered-Mental-Wellness-Companion
npm install
npx expo start
```

Use the Expo CLI prompts to open the app on a device or emulator.

### Available scripts

```bash
npm run dev
npm run lint
npm run build:web
```

## How the current prototype works

1. The user completes a mood check-in.
2. The scan screen currently selects a simulated emotion label rather than predicting emotion from a trained model.
3. A score is calculated using the prototype's check-in logic.
4. Check-in and journal information is persisted locally using AsyncStorage.
5. The analytics screen displays information derived from the saved local records.

## Limitations and responsible use

- The simulated scan output is **not** facial-expression recognition, voice analysis or a validated psychological assessment.
- Scores and mood labels should not be interpreted as medical or mental-health diagnoses.
- Local AsyncStorage persistence is device-local; this repository does not currently document a secure cloud-sync or encrypted clinical-data backend.
- Do not use the prototype as an emergency service or substitute for qualified professional support.

## Roadmap

- Replace simulated scan output with a clearly evaluated, consent-based and privacy-conscious model only if technically and ethically justified.
- Add unit tests for scoring, persistence and data formatting.
- Document data retention, deletion and privacy behavior.
- Improve accessibility and add reproducible screenshots/demo instructions.
- Add CI checks for linting and build validation.

## Contributing

Issues and pull requests are welcome. Please describe the change, include reproduction steps for bugs, and avoid committing secrets, personal journal data or other sensitive information.

## License

No license is currently specified. All rights remain with the repository owner unless a license is added.
