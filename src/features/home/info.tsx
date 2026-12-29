import { router } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Photo } from '@/components/media';
import { PressableScale } from '@/components/pressable-scale';
import { Reveal } from '@/components/reveal';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { caloriesOf, DISHES } from '@/features/menu/dishes';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';

import { layout, SectionTitle } from './section';

type IconName = SymbolViewProps['name'];

const STEP_PHOTOS = [
  require('@/assets/images/home/step1.webp'),
  require('@/assets/images/home/step2.webp'),
  require('@/assets/images/home/step3.webp'),
];

/** How it works, in three steps. */
export function Steps() {
  const theme = useTheme();
  const { t } = useTranslation('home');
  const { digits } = useLanguage();

  return (
    <>
      <SectionTitle title={t('steps.title')} />
      {t('steps.items', { returnObjects: true }).map((step, index) => (
        <Reveal key={step.title} style={[styles.step, { backgroundColor: theme.surface }]}>
          <Photo source={STEP_PHOTOS[index]} style={styles.stepPhoto} contentFit="contain" />
          <View style={styles.stepText}>
            <View style={[styles.stepNumber, { backgroundColor: theme.brand }]}>
              <ThemedText type="defaultBold" themeColor="onBrand">
                {digits(index + 1)}
              </ThemedText>
            </View>
            <View style={styles.flex}>
              <ThemedText type="defaultBold">{step.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {step.text}
              </ThemedText>
            </View>
          </View>
        </Reveal>
      ))}
    </>
  );
}

/** The dishes in a row that scrolls sideways. A tap opens the menu page. */
export function MenuPreview() {
  const theme = useTheme();
  const { t } = useTranslation(['home', 'menu']);
  const { digits } = useLanguage();

  return (
    <>
      <SectionTitle title={t('home:menu.title')} text={t('home:menu.text')} />
      <Reveal order={1}>
        {/* Ten small cards: a plain ScrollView. FlashList does not follow our Arabic direction when it scrolls sideways. */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={layout.sideways}>
          {DISHES.map((dish) => (
            <PressableScale
              key={dish.id}
              accessibilityRole="button"
              onPress={() => router.navigate('/menu')}
              style={[styles.dish, { backgroundColor: theme.surface }]}>
              <Photo source={dish.image} style={styles.dishPhoto} contentFit="contain" />
              <ThemedText type="defaultBold" numberOfLines={1}>
                {t(`menu:dishes.${dish.id}.name`)}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {t('home:menu.dishSummary', { kcal: digits(caloriesOf(dish)), protein: digits(dish.protein) })}
              </ThemedText>
            </PressableScale>
          ))}
        </ScrollView>
      </Reveal>
      <Reveal style={layout.block}>
        <Button title={t('home:menu.button')} variant="outline" onPress={() => router.navigate('/menu')} />
      </Reveal>
    </>
  );
}

const WHY_ICONS: IconName[] = [
  { ios: 'ruler', android: 'straighten', web: 'straighten' },
  { ios: 'fork.knife', android: 'restaurant', web: 'restaurant' },
  { ios: 'battery.100', android: 'battery_full', web: 'battery_full' },
  { ios: 'dumbbell.fill', android: 'fitness_center', web: 'fitness_center' },
];

/** Why NextDay works: four cards, two in a row. */
export function Why() {
  const theme = useTheme();
  const { t } = useTranslation('home');

  return (
    <>
      <SectionTitle title={t('why.title')} text={t('why.text')} />
      <Reveal order={1} style={[layout.block, styles.reasons]}>
        {t('why.items', { returnObjects: true }).map((reason, index) => (
          <View key={reason.title} style={[styles.reason, { backgroundColor: theme.surface }]}>
            <SymbolView name={WHY_ICONS[index]} tintColor={theme.brand} size={26} />
            <ThemedText type="defaultBold">{reason.title}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {reason.text}
            </ThemedText>
          </View>
        ))}
      </Reveal>
    </>
  );
}

const OURS = 92; // width of the NEXTDAY column
const OTHERS = 76;

/** NextDay next to others, point by point. The NEXTDAY column stands out in black. */
export function Comparison() {
  const theme = useTheme();
  const { t } = useTranslation('home');

  return (
    <>
      <SectionTitle title={t('comparison.title')} text={t('comparison.text')} />
      <Reveal order={1} style={layout.block}>
        <View style={[styles.table, { backgroundColor: theme.surface }]}>
          <View style={[styles.ours, { backgroundColor: theme.dark }]} />
          <View style={styles.tableRow}>
            <ThemedText type="smallBold" style={styles.feature}>
              {t('comparison.feature')}
            </ThemedText>
            <ThemedText type="smallBold" themeColor="onDark" style={styles.oursCell}>
              NE
              <ThemedText type="smallBold" themeColor="brand">
                X
              </ThemedText>
              TDAY
            </ThemedText>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.othersCell}>
              {t('comparison.others')}
            </ThemedText>
          </View>
          {t('comparison.rows', { returnObjects: true }).map((feature) => (
            <View
              key={feature}
              accessible
              accessibilityLabel={`${feature}. NEXTDAY: ✓. ${t('comparison.others')}: ✗`}
              style={[styles.tableRow, styles.tableLine, { borderColor: theme.border }]}>
              <ThemedText type="smallBold" style={styles.feature}>
                {feature}
              </ThemedText>
              <View style={styles.oursCell}>
                <View style={[styles.check, { backgroundColor: theme.brand }]}>
                  <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} tintColor={theme.onBrand} size={16} />
                </View>
              </View>
              <View style={styles.othersCell}>
                <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} tintColor={theme.textSecondary} size={18} />
              </View>
            </View>
          ))}
        </View>
      </Reveal>
    </>
  );
}

const FACT_ICONS: IconName[] = [
  { ios: 'clock', android: 'schedule', web: 'schedule' },
  { ios: 'chart.line.uptrend.xyaxis', android: 'trending_up', web: 'trending_up' },
  { ios: 'chart.line.uptrend.xyaxis', android: 'trending_up', web: 'trending_up' },
  { ios: 'repeat', android: 'repeat', web: 'repeat' },
];

/** Food facts from studies: the one black panel of the page. */
export function Facts() {
  const theme = useTheme();
  const { t } = useTranslation('home');

  return (
    <Reveal style={[layout.panel, styles.facts, { backgroundColor: theme.dark }]}>
      <ThemedText type="title" themeColor="onDark" accessibilityRole="header" style={styles.factsTitle}>
        {t('facts.title')}
      </ThemedText>
      {t('facts.items', { returnObjects: true }).map((fact, index) => (
        <View key={fact.source} style={[styles.fact, { borderColor: theme.darkBorder }]}>
          <SymbolView name={FACT_ICONS[index]} tintColor={theme.brand} size={26} />
          <View style={styles.factText}>
            <ThemedText type="defaultBold" themeColor="onDark">
              {fact.text}
            </ThemedText>
            <ThemedText type="small" themeColor="onDarkSecondary">
              {fact.source}
            </ThemedText>
          </View>
        </View>
      ))}
    </Reveal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  step: {
    marginHorizontal: Spacing.three,
    marginBottom: Spacing.three,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  // The shape of the photos themselves, so nothing of them is cut off.
  stepPhoto: { width: '100%', aspectRatio: 800 / 531 },
  stepText: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three },
  stepNumber: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dish: { width: 220, borderRadius: Radius.lg, padding: Spacing.three, gap: Spacing.one },
  dishPhoto: { width: '100%', height: 160, marginBottom: Spacing.two, borderRadius: Radius.md },
  reasons: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  reason: { flexBasis: '45%', flexGrow: 1, gap: Spacing.two, padding: Spacing.three, borderRadius: Radius.lg },
  table: { borderRadius: Radius.lg, overflow: 'hidden' },
  tableRow: { flexDirection: 'row', alignItems: 'center', minHeight: 60, paddingVertical: Spacing.two },
  tableLine: { borderTopWidth: 1 },
  ours: { position: 'absolute', top: 0, bottom: 0, end: OTHERS, width: OURS },
  feature: { flex: 1, paddingHorizontal: Spacing.three },
  oursCell: { width: OURS, alignItems: 'center', textAlign: 'center' },
  othersCell: { width: OTHERS, alignItems: 'center', textAlign: 'center' },
  check: { width: 28, height: 28, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  facts: { padding: Spacing.four },
  factsTitle: { marginBottom: Spacing.two },
  fact: { flexDirection: 'row', gap: Spacing.three, paddingVertical: Spacing.three, borderTopWidth: 1 },
  factText: { flex: 1, gap: Spacing.one },
});
