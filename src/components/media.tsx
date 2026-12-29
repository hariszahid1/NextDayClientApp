import { Image, type ImageContentFit, type ImageSource } from 'expo-image';
import { useIsFocused } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useVideoPlayer, VideoView, type VideoSource } from 'expo-video';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Motion, Radius } from '@/constants/theme';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';

/** Something that is ready at once shows no skeleton at all: a short grey flash looks worse than nothing. */
const SKELETON_DELAY = 150;
const PHOTO_RETRIES = 3;
const RETRY_AFTER = 2000;

/**
 * The grey shape with a light moving over it, shown while something loads. It fills the view around it.
 * Set `visible` to false when the real content is there: the skeleton fades out and is gone.
 */
export function Skeleton({ visible = true }: { visible?: boolean }) {
  const theme = useTheme();
  const { isRTL } = useLanguage();
  const [gone, setGone] = useState(false);
  const opacity = useSharedValue(0);
  const light = useSharedValue(-1); // -1 before the shape, 1 behind it

  useEffect(() => {
    light.set(withRepeat(withTiming(1, { duration: Motion.shimmer, easing: Easing.linear }), -1));
  }, [light]);

  useEffect(() => {
    if (visible) opacity.set(withDelay(SKELETON_DELAY, withTiming(1, Motion.fade)));
    else
      opacity.set(
        withTiming(0, Motion.fade, (finished) => {
          if (finished) scheduleOnRN(setGone, true);
        }),
      );
  }, [visible, opacity]);

  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  const lightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: `${light.get() * (isRTL ? -100 : 100)}%` }],
  }));

  if (gone && !visible) return null;
  return (
    <Animated.View pointerEvents="none" style={[styles.fill, styles.clip, { backgroundColor: theme.skeleton }, fadeStyle]}>
      <Animated.View
        style={[
          styles.fill,
          { backgroundImage: `linear-gradient(90deg, ${theme.skeleton}, ${theme.skeletonLight}, ${theme.skeleton})` },
          lightStyle,
        ]}
      />
    </Animated.View>
  );
}

type PhotoProps = {
  source: ImageSource | number;
  /** The size and shape of the photo. */
  style?: StyleProp<ViewStyle>;
  contentFit?: ImageContentFit;
  /** What the photo shows, for screen readers. Leave out when it is only decoration. */
  label?: string;
};

/** Every photo in the app: a skeleton while it loads, then a soft fade. A failed photo is tried again, like on the website. */
export function Photo({ source, style, contentFit = 'cover', label }: PhotoProps) {
  const [loaded, setLoaded] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!failed || attempt >= PHOTO_RETRIES) return;
    const timer = setTimeout(() => {
      setFailed(false);
      setAttempt(attempt + 1);
    }, RETRY_AFTER);
    return () => clearTimeout(timer);
  }, [failed, attempt]);

  return (
    <View style={[styles.clip, style]}>
      <Skeleton visible={!loaded} />
      <Image
        key={attempt} // a new key loads the photo again
        source={source}
        style={styles.fill}
        contentFit={contentFit}
        transition={Motion.fade.duration}
        accessible={Boolean(label)}
        accessibilityLabel={label}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
    </View>
  );
}

type LoopVideoProps = {
  source: VideoSource;
  /** Whether it is on or close to the screen. Only then it is loaded; far away it uses no memory at all. */
  near: boolean;
  /** Leave out to play whenever it is near. */
  playing?: boolean;
  /** Leave out for a video that never has sound. */
  sound?: { on: boolean; onChange: (on: boolean) => void };
  style?: StyleProp<ViewStyle>;
};

/** A short video that plays again and again, with a skeleton until its first picture. A tap pauses it. */
export function LoopVideo({ near, style, ...rest }: LoopVideoProps) {
  const theme = useTheme();
  return <View style={[styles.clip, { backgroundColor: theme.skeleton }, style]}>{near && <Player {...rest} />}</View>;
}

function Player({ source, playing = true, sound }: Omit<LoopVideoProps, 'near' | 'style'>) {
  const { t } = useTranslation();
  const theme = useTheme();
  const pageOpen = useIsFocused();
  const [ready, setReady] = useState(false);
  // With "Reduce Motion" on, a video waits for a tap.
  const [paused, setPaused] = useState(useReducedMotion());
  const player = useVideoPlayer(source, (created) => {
    created.loop = true;
    created.muted = true;
  });

  const run = playing && pageOpen && !paused;
  useEffect(() => {
    if (run) player.play();
    else player.pause();
  }, [run, player]);

  const muted = !sound?.on;
  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- how expo-video is meant to be used
    player.muted = muted;
  }, [muted, player]);

  return (
    <>
      <VideoView
        player={player}
        style={styles.fill}
        contentFit="cover"
        nativeControls={false}
        surfaceType="textureView" // Android: the only kind that keeps round corners and fades
        onFirstFrameRender={() => setReady(true)}
      />
      <Skeleton visible={!ready} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(paused ? 'playVideo' : 'pauseVideo')}
        onPress={() => setPaused(!paused)}
        style={[styles.fill, styles.center]}>
        {paused && (
          <View style={[styles.play, { backgroundColor: theme.overlay }]}>
            <SymbolView name={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }} tintColor={theme.onDark} size={28} />
          </View>
        )}
      </Pressable>
      {sound && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(sound.on ? 'soundOff' : 'soundOn')}
          hitSlop={8}
          onPress={() => sound.onChange(!sound.on)}
          style={[styles.sound, { backgroundColor: theme.overlay }]}>
          <SymbolView
            name={
              sound.on
                ? { ios: 'speaker.wave.2.fill', android: 'volume_up', web: 'volume_up' }
                : { ios: 'speaker.slash.fill', android: 'volume_off', web: 'volume_off' }
            }
            tintColor={theme.onDark}
            size={18}
          />
        </Pressable>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', top: 0, bottom: 0, start: 0, end: 0 },
  clip: { overflow: 'hidden' },
  center: { alignItems: 'center', justifyContent: 'center' },
  play: { width: 56, height: 56, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  sound: {
    position: 'absolute',
    top: 12,
    end: 12,
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
