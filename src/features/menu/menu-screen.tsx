import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { PressableScale } from '@/components/pressable-scale';
import { Reveal } from '@/components/reveal';
import { ThemedText } from '@/components/themed-text';
import { Motion, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { caloriesOf, DISHES, type Dish } from './dishes';

const FILTERS = [
  { id: 'all', label: 'All', dishes: DISHES },
  { id: 'chicken', label: 'Chicken only', dishes: DISHES.filter((dish) => dish.category === 'chicken') },
] as const;
type FilterId = (typeof FILTERS)[number]['id'];

const FADE_OUT = 140; // ms for the old dishes to leave after a filter change

/** The website's /menu page: every dish with its calories, protein, carbs and fat. */
export function MenuScreen() {
  const theme = useTheme();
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
      data={dishes}
      numColumns={2}
      keyExtractor={(dish) => dish.id}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <Reveal style={styles.header}>
          <ThemedText type="title">Check out our menu</ThemedText>
          <ThemedText themeColor="textSecondary">
            Here&apos;s a taste of what&apos;s included when you subscribe to NextDay
          </ThemedText>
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
  const position = useSharedValue(0);
  const pillStyle = useAnimatedStyle(() => ({ start: `${(position.get() * 100) / FILTERS.length}%` }));

  return (
    <View style={[styles.filters, { backgroundColor: theme.surface }]}>
      <Animated.View style={[styles.filterPill, pillStyle]}>
        <View style={[styles.filterPillFill, { backgroundColor: theme.background }]} />
      </Animated.View>
      {FILTERS.map(({ id, label }, index) => (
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
            {label}
          </ThemedText>
        </PressableScale>
      ))}
    </View>
  );
}

function DishCard({ dish, visible }: { dish: Dish; visible: SharedValue<number> }) {
  const theme = useTheme();
  const appearStyle = useAnimatedStyle(() => ({
    opacity: visible.get(),
    transform: [{ translateY: (1 - visible.get()) * 16 }],
  }));

  return (
    <Animated.View style={[styles.cell, appearStyle]}>
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <Image source={dish.image} recyclingKey={dish.id} style={styles.photo} contentFit="contain" accessibilityLabel={dish.name} />
        <ThemedText type="smallBold" themeColor="brand">
          {caloriesOf(dish)} kcal
        </ThemedText>
        <ThemedText type="defaultBold" numberOfLines={2} style={styles.name}>
          {dish.name}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={2} style={styles.ingredients}>
          {dish.ingredients}
        </ThemedText>
        <View style={[styles.macros, { borderColor: theme.border }]}>
          <Macro grams={dish.protein} label="Protein" />
          <Macro grams={dish.carbs} label="Carbs" />
          <Macro grams={dish.fat} label="Fat" />
        </View>
      </View>
    </Animated.View>
  );
}

function Macro({ grams, label }: { grams: number; label: string }) {
  return (
    <View style={styles.macro}>
      <ThemedText type="smallBold">{grams}g</ThemedText>
      <ThemedText type="tiny" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: Spacing.two, paddingBottom: Spacing.five },
  header: { paddingHorizontal: Spacing.two, paddingBottom: Spacing.two, gap: Spacing.two },
  filters: { flexDirection: 'row', borderRadius: Radius.pill, marginVertical: Spacing.two },
  filterPill: { position: 'absolute', top: 0, bottom: 0, width: `${100 / FILTERS.length}%`, padding: Spacing.one },
  filterPillFill: { flex: 1, borderRadius: Radius.pill },
  filter: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  cell: { flex: 1, padding: Spacing.two },
  card: { borderRadius: Radius.lg, padding: Spacing.three, gap: Spacing.one },
  photo: { width: '100%', height: 120, marginBottom: Spacing.two },
  // Two lines kept for every card, so cards in a row line up.
  name: { minHeight: 44 },
  ingredients: { minHeight: 36 },
  macros: { flexDirection: 'row', borderTopWidth: 1, marginTop: Spacing.two, paddingTop: Spacing.two },
  macro: { flex: 1, alignItems: 'center' },
});
