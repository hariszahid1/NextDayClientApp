import { useScrollToTop } from 'expo-router';
import { createContext, use, useRef, type ReactNode } from 'react';
import type { ScrollViewProps, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Motion } from '@/constants/theme';

const RISE = 28; // how far a block travels up while it appears
const EDGE = 60; // how much of a block must be on the screen before it appears
const NEAR = 250; // how far outside the screen a block already counts as "near", see onNearChange

type Scroll = { offset: SharedValue<number>; height: SharedValue<number>; contentHeight: SharedValue<number> };
const ScrollContext = createContext<Scroll | null>(null);

type RevealScrollViewProps = ScrollViewProps & {
  /** Something that floats above the page and does not scroll with it, e.g. the WhatsApp button. */
  floating?: ReactNode;
};

/** A ScrollView that tells the blocks inside it (and `floating`) how far the customer has scrolled. */
export function RevealScrollView({ children, floating, ...rest }: RevealScrollViewProps) {
  const offset = useSharedValue(0);
  const height = useSharedValue(0);
  const contentHeight = useSharedValue(0);
  const page = useRef<Animated.ScrollView>(null);
  useScrollToTop(page); // a tap on the open page in the tab bar
  const onScroll = useAnimatedScrollHandler((event) => {
    offset.set(event.contentOffset.y);
  });

  return (
    <ScrollContext value={{ offset, height, contentHeight }}>
      <Animated.ScrollView
        {...rest}
        ref={page}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onContentSizeChange={(_, newHeight) => contentHeight.set(newHeight)}
        onLayout={(event) => height.set(event.nativeEvent.layout.height)}>
        {children}
      </Animated.ScrollView>
      {floating}
    </ScrollContext>
  );
}

/** The scroll position of the RevealScrollView around this component. */
export function useScroll() {
  const scroll = use(ScrollContext);
  if (!scroll) throw new Error('useScroll must be used inside RevealScrollView');
  return scroll;
}

type RevealProps = {
  children: ReactNode;
  /** 0, 1, 2...: blocks that appear together start one after another in this order. */
  order?: number;
  style?: StyleProp<ViewStyle>;
  /** Tells when the block comes near the screen and when it is far away again. Videos load and play by it. */
  onNearChange?: (near: boolean) => void;
};

/**
 * Fades its content in and lifts it into place, once.
 * As a direct child of RevealScrollView it waits until it is scrolled onto the screen; anywhere else it starts at once.
 */
export function Reveal({ children, order = 0, style, onNearChange }: RevealProps) {
  const scroll = use(ScrollContext);
  const top = useSharedValue(-1); // -1: not measured yet
  const height = useSharedValue(0);
  const progress = useSharedValue(0);

  useAnimatedReaction(
    () => {
      if (top.get() < 0) return false;
      if (!scroll) return true;
      return scroll.height.get() > 0 && top.get() + EDGE < scroll.offset.get() + scroll.height.get();
    },
    (onScreen, wasOnScreen) => {
      if (onScreen && !wasOnScreen && progress.get() === 0) {
        progress.set(withDelay(order * Motion.stagger, withTiming(1, Motion.reveal)));
      }
    },
  );

  useAnimatedReaction(
    () => {
      if (!onNearChange || !scroll || top.get() < 0) return false;
      const screenTop = scroll.offset.get();
      const screenBottom = screenTop + scroll.height.get();
      return top.get() < screenBottom + NEAR && top.get() + height.get() > screenTop - NEAR;
    },
    (near, wasNear) => {
      if (onNearChange && near !== (wasNear ?? false)) scheduleOnRN(onNearChange, near);
    },
  );

  const animatedStyle = useAnimatedStyle(() => ({
    // Never fully 0: screen readers skip views that are completely invisible.
    opacity: 0.02 + 0.98 * progress.get(),
    transform: [{ translateY: (1 - progress.get()) * RISE }],
  }));

  return (
    <Animated.View
      onLayout={({ nativeEvent: { layout } }) => {
        top.set(Math.max(0, layout.y));
        height.set(layout.height);
      }}
      style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
}
