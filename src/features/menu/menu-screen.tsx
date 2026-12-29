import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { useScrollToTop } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Photo } from '@/components/media';
import { PressableScale } from '@/components/pressable-scale';
import { Reveal } from '@/components/reveal';
import { useTabBarSpace } from '@/components/tab-bar';
import { TextRoom, ThemedText } from '@/components/themed-text';
import { Motion, Radius, Spacing } from '@/constants/theme';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';

import { caloriesOf, DISHES, type Dish } from './dishes';

const FILTERS = [
  { id: 'all', dishes: DISHES },
  { id: 'chicken', dishes: DISHES.filter((dish) => dish.category === 'chicken') },
] as const;
type FilterId = (typeof FILTERS)[number]['id'];

const FADE_OUT = 140; // ms for the old dishes to leave after a filter change

/** The website's /menu page: every dish with its calories, protein, carbs and fat. */
export function MenuScreen() {
  const { language } = useLanguage();
  // The key opens the page anew, with its opening movement, when the language changes.
  return <Menu key={language} />;
}

function Menu() {
  const theme = useTheme();
  const space = useTabBarSpace();
  const list = useRef<FlashListRef<Dish>>(null);
  useScrollToTop(list);
  const { t } = useTranslation('menu');
  const [filterId, setFilterId] = useState<FilterId>('all');
  // The filter whose dishes are on the screen: it follows the chosen one as soon as the old dishes have faded out.
  // An object, so that setting the same filter again still starts the effect below.
  const [shown, setShown] = useState<{ id: FilterId }>({ id: 'all' });
  const dishes = FILTERS.find((filter) => filter.id === shown.id)!.dishes;

  const visible = useSharedValue(0); // 0 hidden, 1 shown: all cards together
  useEffect(() => {
    visible.set(withTiming(1, Motion.reveal));
  }, [shown, visible]);

  const changeFilter = (id: FilterId) => {
    if (id === filterId) return;
    setFilterId(id);
    visible.set(
      withTiming(0, { duration: FADE_OUT }, (finished) => {
        if (finished) scheduleOnRN(setShown, { id });
      }),
    );
  };

  return (
    <FlashList
      ref={list}
      data={dishes}
      numColumns={2}
      keyExtractor={(dish) => dish.id}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[styles.content, { paddingBottom: space }]}
      ListHeaderComponent={
        <Reveal style={styles.header}>
          <ThemedText type="title">{t('title')}</ThemedText>
          <ThemedText themeColor="textSecondary">{t('text')}</ThemedText>
          <FilterSwitch value={filterId} onChange={changeFilter} />
        </Reveal>
      }
      renderItem={({ item }) => <DishCard dish={item} visible={visible} />}
    />
  );
}

/** Two choices side by side; the white pill slides to the chosen one. */
function FilterSwitch({ value, onChange }: { value: FilterId; onChange: (id: FilterId) => void }) {
  const theme = useTheme();
  const { t } = useTranslation('menu');
  const position = useSharedValue(0);
  const pillStyle = useAnimatedStyle(() => ({ start: `${(position.get() * 100) / FILTERS.length}%` }));

  return (
    <View style={[styles.filters, { backgroundColor: theme.surface }]}>
      <Animated.View style={[styles.filterPill, pillStyle]}>
        <View style={[styles.filterPillFill, { backgroundColor: theme.background }]} />
      </Animated.View>
      {FILTERS.map(({ id }, index) => (
        <PressableScale
          key={id}
          accessibilityRole="button"
          accessibilityState={{ selected: id === value }}
          onPress={() => {
            position.set(withTiming(index, Motion.move));
            onChange(id);
          }}
          style={styles.filter}>
          <ThemedText type="smallBold" themeColor={id === value ? 'text' : 'textSecondary'}>
            {t(`filters.${id}`)}
          </ThemedText>
        </PressableScale>
      ))}
    </View>
  );
}

function DishCard({ dish, visible }: { dish: Dish; visible: SharedValue<number> }) {
  const theme = useTheme();
  const { t } = useTranslation(['menu', 'common']);
  const { digits } = useLanguage();
  const name = t(`menu:dishes.${dish.id}.name`);
  const appearStyle = useAnimatedStyle(() => ({
    opacity: visible.get(),
    transform: [{ translateY: (1 - visible.get()) * 16 }],
  }));

  return (
    <Animated.View style={[styles.cell, appearStyle]}>
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        {/* The key: when the list uses this card for another dish, its photo starts with a new skeleton. */}
        <Photo key={dish.id} source={dish.image} style={styles.photo} contentFit="contain" label={name} />
        <ThemedText type="smallBold" themeColor="brand">
          {t('common:kcal', { value: digits(caloriesOf(dish)) })}
        </ThemedText>
        <ThemedText type="defaultBold" numberOfLines={2} style={styles.name}>
          {name}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={2} style={styles.ingredients}>
          {t(`menu:dishes.${dish.id}.ingredients`)}
        </ThemedText>
        <View style={[styles.macros, { borderColor: theme.border }]}>
          <Macro grams={dish.protein} label={t('menu:protein')} />
          <Macro grams={dish.carbs} label={t('menu:carbs')} />
          <Macro grams={dish.fat} label={t('menu:fat')} />
        </View>
      </View>
    </Animated.View>
  );
}

function Macro({ grams, label }: { grams: number; label: string }) {
  const { t } = useTranslation();
  const { digits } = useLanguage();
  return (
    <View style={styles.macro}>
      <ThemedText type="smallBold">{t('grams', { value: digits(grams) })}</ThemedText>
      <ThemedText type="tiny" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: Spacing.two },
  header: { paddingHorizontal: Spacing.two, paddingTop: Spacing.three, paddingBottom: Spacing.two, gap: Spacing.two },
  filters: { flexDirection: 'row', borderRadius: Radius.pill, marginVertical: Spacing.two },
  filterPill: { position: 'absolute', top: 0, bottom: 0, width: `${100 / FILTERS.length}%`, padding: Spacing.one },
  filterPillFill: { flex: 1, borderRadius: Radius.pill },
  filter: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  cell: { flex: 1, padding: Spacing.two },
  card: { borderRadius: Radius.lg, padding: Spacing.three, gap: Spacing.one },
  photo: { width: '100%', height: 120, marginBottom: Spacing.two, borderRadius: Radius.md },
  // Two lines kept for every card, so cards in a row line up.
  name: { minHeight: 44 + TextRoom.default },
  ingredients: { minHeight: 36 + TextRoom.small },
  macros: { flexDirection: 'row', borderTopWidth: 1, marginTop: Spacing.two, paddingTop: Spacing.two },
  macro: { flex: 1, alignItems: 'center' },
});
