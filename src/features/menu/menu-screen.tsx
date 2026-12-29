import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { caloriesOf, DISHES, type Dish } from './dishes';

const FILTERS = [
  { id: 'all', label: 'All', dishes: DISHES },
  { id: 'chicken', label: 'Chicken only', dishes: DISHES.filter((dish) => dish.category === 'chicken') },
] as const;

/** The website's /menu page: every dish with its calories, protein, carbs and fat. */
export function MenuScreen() {
  const theme = useTheme();
  const [filterId, setFilterId] = useState<(typeof FILTERS)[number]['id']>('all');
  const dishes = FILTERS.find((filter) => filter.id === filterId)!.dishes;

  return (
    <FlashList
      data={dishes}
      numColumns={2}
      keyExtractor={(dish) => dish.id}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <View style={styles.header}>
          <ThemedText type="title">Check out our menu</ThemedText>
          <ThemedText themeColor="textSecondary">
            Here&apos;s a taste of what&apos;s included when you subscribe to NextDay
          </ThemedText>
          <View style={styles.filters}>
            {FILTERS.map(({ id, label }) => {
              const active = id === filterId;
              return (
                <PressableScale
                  key={id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setFilterId(id)}
                  style={[styles.filter, { backgroundColor: active ? theme.brand : theme.surface }]}>
                  <ThemedText type="smallBold" themeColor={active ? 'onBrand' : 'text'}>
                    {label}
                  </ThemedText>
                </PressableScale>
              );
            })}
          </View>
        </View>
      }
      renderItem={({ item }) => <DishCard dish={item} />}
    />
  );
}

function DishCard({ dish }: { dish: Dish }) {
  const theme = useTheme();
  return (
    <View style={styles.cell}>
      <View style={[styles.card, { borderColor: theme.border }]}>
        <Image source={dish.image} style={styles.photo} contentFit="contain" transition={200} accessibilityLabel={dish.name} />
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
    </View>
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
  filters: { flexDirection: 'row', gap: Spacing.two, paddingVertical: Spacing.two },
  filter: { paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, borderRadius: Radius.pill },
  cell: { flex: 1, padding: Spacing.two },
  card: { borderWidth: 1, borderRadius: Radius.md, padding: Spacing.three, gap: Spacing.one },
  photo: { width: '100%', height: 120, marginBottom: Spacing.two },
  // Two lines kept for every card, so cards in a row line up.
  name: { minHeight: 44 },
  ingredients: { minHeight: 36 },
  macros: { flexDirection: 'row', borderTopWidth: 1, marginTop: Spacing.two, paddingTop: Spacing.two },
  macro: { flex: 1, alignItems: 'center' },
});
