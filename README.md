# NextDay App

The NextDay customer app for iPhone first, and Android too. It uses the same backend as the website (NextDayClientBackEnd).
- **Framework:** React Native + Expo (SDK 58), TypeScript strict, React Compiler on. Expo Router with a native stack.
- **Folders:** `src/app/` = one short file per page address. `src/features/<name>/` = everything one feature needs (screen, parts, data, server calls). `src/components/`, `hooks/`, `constants/`, `lib/` = only what several features share.
- **Animation:** Reanimated 4 (UI-thread animations) + Gesture Handler (swipes, drags). Lottie for designer-made animations.
- **Movement:** calm, no bounce, one feel everywhere: timings come from `Motion` in `theme.ts`. Blocks of a page appear with `Reveal`; on a scrolling page put them directly inside `RevealScrollView`.
- **UI rules:** colours, spacing, radius and timings come only from `src/constants/theme.ts`. Every tappable uses `PressableScale` (spring + haptic). Long lists use FlashList, never ScrollView + map. Images use `expo-image`.
- **Arabic-ready:** use `start`/`end` (`marginStart`, `paddingEnd`), never `left`/`right`, so the layout flips for RTL.

**Run:** iPhone: `npm start`, then scan the QR code with Expo Go. Android emulator: `npm run android` (builds, installs and opens the app). 