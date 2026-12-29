# NextDay App

This is the NextDay customer app. We build it for iPhone first, and it runs on Android too. It talks to the same backend as the website (NextDayClientBackEnd).

It's written in TypeScript with React Native and Expo (SDK 58). Expo Router handles the pages, Reanimated handles the animations.

## Running it

Run `npm install` first.

On an iPhone, run `npm start` and scan the QR code with Expo Go.

On the Android emulator, run `npm run android`. The first build takes a while. After that, `npm start` is enough, unless you add a package with native code.

Before you commit, run `npm run typecheck` and `npm run lint`.

## Where things are

- `src/app/` has one small file per page. The pages in the bottom bar are in `src/app/(tabs)/`.
- `src/features/` is where the real work is. Each feature has its own folder with its screens, data and server calls.
- `src/components/`, `src/hooks/`, `src/constants/` and `src/lib/` are for things that more than one feature uses.
- `src/locales/` has all the texts, in English and Arabic.

To add a page to the bottom bar, create its file in `src/app/(tabs)/`, add it to `_layout.tsx` in the same folder, and give it an icon in `src/components/tab-bar.tsx`. Leave `useTabBarSpace()` free at the end of the page, otherwise the bar covers the last part.

## Building screens

Colours, spacing and timings are in `src/constants/theme.ts`. Please take them from there instead of typing new values into a screen.

We already have parts for the common things:

- `PressableScale` for anything you can tap
- `Photo` and `LoopVideo` for images and videos, so they show a skeleton while loading
- `ThemedText` for text
- `FlashList` for long lists

Don't put `paddingTop` or `marginTop` on a `ThemedText`. iPhones cut off the top of Arabic letters when there isn't enough room, and `ThemedText` uses those two to prevent it. Put the space on the view around it.

## Animations

We keep them calm. Things fade or slide into place once and then stay still. Nothing bounces.

These are the ones we use:

- Sections fade in and move up a little when you scroll to them. Put them directly inside `RevealScrollView` and wrap them in `Reveal`.
- On Home, the headline slides up line by line and the photo zooms out slightly.
- Buttons and cards shrink a bit when you press them, with a small vibration.
- FAQ answers, the menu filter, the white pill in the bottom bar and the WhatsApp button all move at the same speed (`Motion.move`).
- When you change the menu filter, the old dishes fade out and the new ones fade in.
- Photos and videos show a grey skeleton first, then fade in. If they load quickly, you won't see the skeleton at all.
- Bottom bar pages change with a quick fade. Other pages slide in like on an iPhone, and login comes up from the bottom.

If you add a new one, use the timings in `Motion` (in `theme.ts`) and animate only `opacity` and `transform`, because anything else can get jerky on slower phones. The FAQ is the one place where we animate height.

Also try it with "Reduce Motion" turned on in the phone's settings. Our animations switch off by themselves, and videos wait until you tap them.

Videos start muted and only play when they're close to the screen. Home is a long page, so we draw the top first and the rest right after. That's what `useDeferredValue` is doing in `home-screen.tsx`.

## Arabic and English

We use i18next, same as the website. The app opens in the language the customer picked last time. If they never picked one, it follows the phone, and if the phone uses neither language, it opens in Arabic. Customers can change it on the More page.

Don't write text directly in a screen. Add it to both `src/locales/en/` and `src/locales/ar/`, then show it with `t('...')`. If you forget the Arabic one, the type check will tell you.

A few things to know about Arabic:

- Use `start` and `end` in styles, not `left` and `right`, so the layout flips by itself.
- For arrows, check `isRTL` from `useLanguage`.
- Lists that scroll sideways need a normal `ScrollView`. `FlashList` doesn't flip when it's horizontal.
- `digits(28)` gives you ٢٨ in Arabic. Use it for amounts, not for phone numbers or codes.
- If an Arabic sentence starts with an English word, put `\u200f` at the start of it, or the order comes out wrong.
