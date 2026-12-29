import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Fragment, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { openPlans } from '@/constants/links';
import { Motion, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const BAR_HEIGHT = 66;

// One icon for every file in src/app/(tabs)/.
const ICONS: Record<string, SymbolViewProps['name']> = {
  index: { ios: 'house.fill', android: 'home', web: 'home' },
  menu: { ios: 'fork.knife', android: 'restaurant', web: 'restaurant' },
  more: { ios: 'line.3.horizontal', android: 'menu', web: 'menu' },
};

const useBarBottom = () => Math.max(useSafeAreaInsets().bottom - Spacing.two, Spacing.three);

/** How much space the bar takes at the bottom of a page. Leave it free at the end of everything that scrolls. */
export const useTabBarSpace = () => useBarBottom() + BAR_HEIGHT + Spacing.three;

/** The floating bar at the bottom: the main pages, with a white pill that slides to the open one, and the plans. */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const bottom = useBarBottom();
  // Plans stands before the last page (More), so that page is one place further.
  const last = state.routes.length - 1;
  const placeOf = (index: number) => (index === last ? index + 1 : index);
  const place = placeOf(state.index);
  const position = useSharedValue(place);
  const width = 100 / (state.routes.length + 1); // of one item, in %; the extra one is Plans
  const pillStyle = useAnimatedStyle(() => ({ start: `${position.get() * width}%` }));

  // Pages can also change without a tap on the bar: "View Menu" on Home, or Android's back button.
  useEffect(() => {
    position.set(withTiming(place, Motion.move));
  }, [place, position]);

  return (
    <>
      {/* The page fades out behind the bar, so no half words stick out around it. */}
      <View
        pointerEvents="none"
        style={[
          styles.fade,
          { height: bottom + BAR_HEIGHT, backgroundImage: `linear-gradient(to top, ${theme.background} 35%, ${theme.background}00)` },
        ]}
      />
      <View style={[styles.bar, { bottom, backgroundColor: theme.dark, borderColor: theme.darkBorder }]}>
        <View accessibilityRole="tablist" style={styles.items}>
          <Animated.View style={[styles.pill, { width: `${width}%`, backgroundColor: theme.background }, pillStyle]} />
          {state.routes.map((route, index) => {
            const open = index === state.index;
            return (
              <Fragment key={route.key}>
                {index === last && (
                  // Not a page of the app yet, so the pill never moves to it.
                  <Item
                    role="button"
                    icon={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
                    label={t('plans')}
                    onPress={openPlans}
                  />
                )}
                <Item
                  role="tab"
                  icon={ICONS[route.name]}
                  label={descriptors[route.key].options.title ?? route.name}
                  selected={open}
                  onPress={() => {
                    // A tap on the open page scrolls it back to its top (see useScrollToTop).
                    emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                    if (open) return;
                    // At once, also when the page itself needs a moment.
                    position.set(withTiming(placeOf(index), Motion.move));
                    navigateToTab(route.key);
                  }}
                />
              </Fragment>
            );
          })}
        </View>
      </View>
    </>
  );
}

type ItemProps = {
  role: 'tab' | 'button';
  icon: SymbolViewProps['name'];
  label: string;
  selected?: boolean;
  onPress: () => void;
};

function Item({ role, icon, label, selected = false, onPress }: ItemProps) {
  const theme = useTheme();
  const color = selected ? 'text' : 'onDarkSecondary';

  return (
    <PressableScale
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={styles.item}>
      <SymbolView name={icon} tintColor={theme[color]} size={22} />
      <ThemedText type="tiny" themeColor={color} numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.label}>
        {label}
      </ThemedText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  fade: { position: 'absolute', start: 0, end: 0, bottom: 0 },
  bar: {
    position: 'absolute',
    start: Spacing.three,
    end: Spacing.three,
    height: BAR_HEIGHT,
    padding: Spacing.one,
    borderRadius: Radius.pill,
    borderWidth: 1,
    boxShadow: '0 10px 28px rgba(0, 0, 0, 0.28)',
  },
  items: { flex: 1, flexDirection: 'row' },
  pill: { position: 'absolute', top: 0, bottom: 0, borderRadius: Radius.pill },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.half },
  label: { fontWeight: 600 },
});
