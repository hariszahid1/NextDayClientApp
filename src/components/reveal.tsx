import { createContext, use, type ReactNode } from 'react';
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

import { Motion } from '@/constants/theme';

const RISE = 28; // how far a block travels up while it appears
const EDGE = 60; // how much of a block must be on the screen before it appears

type Scroll = { offset: SharedValue<number>; height: SharedValue<number> };
const ScrollContext = createContext<Scroll | null>(null);

/** A ScrollView that tells the `Reveal` blocks inside it how far the customer has scrolled. */
export function RevealScrollView({ children, ...rest }: ScrollViewProps) {
  const offset = useSharedValue(0);
  const height = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    offset.set(event.contentOffset.y);
  });

  return (
    <ScrollContext value={{ offset, height }}>
      <Animated.ScrollView
        {...rest}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onLayout={(event) => height.set(event.nativeEvent.layout.height)}>
        {children}
      </Animated.ScrollView>
    </ScrollContext>
  );
}

type RevealProps = {
  children: ReactNode;
  /** 0, 1, 2...: blocks that appear together start one after another in this order. */
  order?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Fades its content in and lifts it into place, once.
 * As a direct child of RevealScrollView it waits until it is scrolled onto the screen; anywhere else it starts at once.
 */
export function Reveal({ children, order = 0, style }: RevealProps) {
  const scroll = use(ScrollContext);
  const top = useSharedValue(-1); // -1: not measured yet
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

  const animatedStyle = useAnimatedStyle(() => ({
    // Never fully 0: screen readers skip views that are completely invisible.
    opacity: 0.02 + 0.98 * progress.get(),
    transform: [{ translateY: (1 - progress.get()) * RISE }],
  }));

  return (
    <Animated.View onLayout={(event) => top.set(Math.max(0, event.nativeEvent.layout.y))} style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
}
