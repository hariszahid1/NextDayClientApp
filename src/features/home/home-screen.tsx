import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { router, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { openBrowserAsync } from 'expo-web-browser';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { PressableScale } from '@/components/pressable-scale';
import { Reveal, RevealScrollView } from '@/components/reveal';
import { ThemedText } from '@/components/themed-text';
import { Motion, Radius, Spacing } from '@/constants/theme';
import { useSession } from '@/features/auth/use-session';
import { caloriesOf, DISHES, type Dish } from '@/features/menu/dishes';
import { useTheme } from '@/hooks/use-theme';

// All texts below are the website homepage's own.
const VALUE_PROPS = ['95% macro accuracy', '±85 calorie margin of error', 'Personalized protein target', 'Daily nutrition label with your name'];

const STEPS = [
  { title: 'Calculate Your Macros', text: 'We determine your exact calories and protein needs' },
  { title: 'Choose Your Protein Plan', text: '120g, 140g, 160g, 185g, or 200g' },
  { title: 'Fresh Meals Delivered Daily', text: 'Measured with precision. Same delivery time. No hidden oils' },
];

const FAQ = [
  { question: 'Are the meals suitable for fat loss or muscle gain?', answer: 'Yes. Our meals are designed to support any goal. You choose your daily calories & exact protein grams, and we prepare every meal with precise measurements—whether your goal is fat loss or muscle building.' },
  { question: 'Do you offer high-protein meal options?', answer: 'Absolutely. This is one of our strongest advantages. You can choose any protein amount you prefer, even very high amounts.' },
  { question: 'Are the meals suitable for fasting intermission?', answer: 'Yes. Our meals are high in protein, which helps you stay full longer and makes sticking to your fasting window much easier.' },
  { question: 'Are the calories and protein consistent every day?', answer: 'Yes. Both calories and protein are measured accurately and remain consistent daily. We weigh every ingredient before and after cooking to ensure precision.' },
  { question: 'How do I know the meal contains the exact amount of protein I requested?', answer: 'Each meal comes with a personal sticker showing all details: protein, calories, carbs, and fats—so you can feel confident everything is measured accurately for you.' },
];

// The first blocks wait this many steps, so the launch logo has faded before they move.
const OPENING = 4;

/** Choosing and paying for a plan is not in the app yet, so it opens the website's page. */
const openPlans = () => {
  void openBrowserAsync('https://nextday.sa/plan-selection');
};

export function HomeScreen() {
  const theme = useTheme();
  const { customer, signOut } = useSession();
  const firstName = customer?.name.split(' ')[0];

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: () => (
            <Image source={require('@/assets/images/logo.svg')} style={styles.logo} contentFit="contain" accessibilityLabel="NextDay" />
          ),
          headerRight: () => (
            <PressableScale
              accessibilityRole="button"
              hitSlop={Spacing.two}
              onPress={() => (customer ? signOut() : router.push('/login'))}
              style={styles.headerButton}>
              <ThemedText type="defaultBold" themeColor="brand">
                {customer ? 'Logout' : 'Log In'}
              </ThemedText>
            </PressableScale>
          ),
        }}
      />
      <RevealScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={{ backgroundColor: theme.background }}
        contentContainerStyle={styles.content}>
        <Reveal order={OPENING} style={[styles.eyebrow, { backgroundColor: theme.surface }]}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            {customer ? `Welcome back${firstName ? `, ${firstName}` : ''}` : '3-day trial full menu sample'}
          </ThemedText>
        </Reveal>
        <View accessible accessibilityRole="header" accessibilityLabel="Fuel Your Workouts." style={styles.headline}>
          <RisingLine order={OPENING + 1}>
            <ThemedText type="hero" themeColor="brand">
              Fuel
            </ThemedText>
          </RisingLine>
          <RisingLine order={OPENING + 2}>
            <ThemedText type="hero">Your Workouts.</ThemedText>
          </RisingLine>
        </View>
        <Reveal order={OPENING + 3} style={styles.block}>
          <ThemedText themeColor="textSecondary">
            Create a weekly meal plan that suits your tastes & body needs. Take complete control of your protein and
            calories intake!
          </ThemedText>
        </Reveal>
        <Reveal order={OPENING + 4} style={[styles.block, styles.heroAction]}>
          <Button title="Discover the packages" onPress={openPlans} />
          <ThemedText type="small" themeColor="textSecondary" style={styles.centered}>
            Pause or cancel anytime
          </ThemedText>
        </Reveal>

        <Reveal order={OPENING + 5} style={styles.block}>
          <HeroPhoto />
          <View style={styles.valueProps}>
            {VALUE_PROPS.map((text) => (
              <View key={text} style={[styles.valueProp, { backgroundColor: theme.surface }]}>
                <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} tintColor={theme.brand} size={18} />
                <ThemedText type="smallBold">{text}</ThemedText>
              </View>
            ))}
          </View>
        </Reveal>

        <Reveal style={[styles.block, styles.section]}>
          <ThemedText type="title">The Menu</ThemedText>
          <ThemedText themeColor="textSecondary">Healthy, macro-focused meals crafted by chefs.</ThemedText>
        </Reveal>
        <Reveal order={1}>
          <FlashList
            horizontal
            data={DISHES}
            keyExtractor={(dish) => dish.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dishes}
            ItemSeparatorComponent={DishGap}
            renderItem={({ item }) => <DishCard dish={item} />}
          />
        </Reveal>
        <Reveal style={styles.block}>
          <Button title="View Menu" variant="outline" onPress={() => router.push('/menu')} />
        </Reveal>

        <Reveal style={[styles.panel, { backgroundColor: theme.dark }]}>
          <ThemedText type="title" themeColor="onDark" style={styles.panelTitle}>
            How it works
          </ThemedText>
          {STEPS.map((step, index) => (
            <View key={step.title} style={[styles.step, { borderColor: theme.darkBorder }]}>
              <View style={[styles.stepNumber, { backgroundColor: theme.brand }]}>
                <ThemedText type="defaultBold" themeColor="onBrand">
                  {index + 1}
                </ThemedText>
              </View>
              <View style={styles.stepText}>
                <ThemedText type="defaultBold" themeColor="onDark">
                  {step.title}
                </ThemedText>
                <ThemedText type="small" themeColor="onDarkSecondary">
                  {step.text}
                </ThemedText>
              </View>
            </View>
          ))}
        </Reveal>

        <Reveal style={[styles.block, styles.section]}>
          <ThemedText type="title">Frequently Asked Questions</ThemedText>
        </Reveal>
        <Reveal order={1} style={styles.block}>
          {FAQ.map((item) => (
            <FaqRow key={item.question} {...item} />
          ))}
        </Reveal>

        <Reveal style={[styles.panel, styles.closing, { backgroundColor: theme.surface }]}>
          <ThemedText type="title">Ready to transform your nutrition?</ThemedText>
          <ThemedText themeColor="textSecondary">Get fully measured, gym-focused meals delivered to your door.</ThemedText>
          <Button title="Start My Plan" onPress={openPlans} />
        </Reveal>
      </RevealScrollView>
    </>
  );
}

/** One line of the big headline: it slides up from behind an invisible edge. */
function RisingLine({ order, children }: { order: number; children: ReactNode }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withDelay(order * Motion.stagger, withTiming(1, Motion.reveal)));
  }, [order, progress]);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ translateY: `${(1 - progress.get()) * 110}%` }] }));

  return (
    <View style={styles.risingLine}>
      <Animated.View style={animatedStyle}>{children}</Animated.View>
    </View>
  );
}

/** The photo starts slightly zoomed in and settles to its normal size. */
function HeroPhoto() {
  const scale = useSharedValue(1.12);
  useEffect(() => {
    scale.set(withDelay((OPENING + 5) * Motion.stagger, withTiming(1, { ...Motion.reveal, duration: 1400 })));
  }, [scale]);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <View style={styles.heroFrame}>
      <Animated.View style={animatedStyle}>
        <Image source={require('@/assets/images/hero.webp')} style={styles.heroPhoto} contentFit="cover" />
      </Animated.View>
    </View>
  );
}

function DishCard({ dish }: { dish: Dish }) {
  const theme = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      onPress={() => router.push('/menu')}
      style={[styles.dish, { backgroundColor: theme.surface }]}>
      <Image source={dish.image} style={styles.dishPhoto} contentFit="contain" transition={200} />
      <ThemedText type="defaultBold" numberOfLines={1}>
        {dish.name}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {caloriesOf(dish)} kcal · {dish.protein}g protein
      </ThemedText>
    </PressableScale>
  );
}

function DishGap() {
  return <View style={styles.dishGap} />;
}

function FaqRow({ question, answer }: { question: string; answer: string }) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const progress = useSharedValue(0); // 0 closed, 1 open
  const answerHeight = useSharedValue(0);

  const answerStyle = useAnimatedStyle(() => ({ height: progress.get() * answerHeight.get(), opacity: progress.get() }));
  const chevronStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${progress.get() * 180}deg` }] }));

  const toggle = () => {
    progress.set(withTiming(open ? 0 : 1, Motion.move));
    setOpen(!open);
  };

  return (
    <View style={[styles.faq, { borderColor: theme.border }]}>
      <PressableScale
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={toggle}
        style={styles.faqQuestion}>
        <ThemedText type="defaultBold" style={styles.flex}>
          {question}
        </ThemedText>
        <Animated.View style={chevronStyle}>
          <SymbolView
            name={{ ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }}
            tintColor={theme.textSecondary}
            size={18}
          />
        </Animated.View>
      </PressableScale>
      <Animated.View
        accessibilityElementsHidden={!open}
        importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
        style={[styles.faqAnswer, answerStyle]}>
        {/* Kept out of the layout, so its full height is known before it opens. */}
        <View style={styles.faqAnswerText} onLayout={(event) => answerHeight.set(event.nativeEvent.layout.height)}>
          <ThemedText themeColor="textSecondary">{answer}</ThemedText>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { textAlign: 'center' },
  logo: { width: 142, height: 16 },
  headerButton: { paddingHorizontal: Spacing.two, paddingVertical: Spacing.one },
  content: { paddingTop: Spacing.three, paddingBottom: Spacing.six },
  block: { paddingHorizontal: Spacing.three, marginBottom: Spacing.three },
  section: { paddingTop: Spacing.five, gap: Spacing.two },
  panel: { marginHorizontal: Spacing.two, marginTop: Spacing.four, padding: Spacing.four, borderRadius: Radius.lg },
  eyebrow: {
    alignSelf: 'flex-start',
    marginHorizontal: Spacing.three,
    marginBottom: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
  },
  headline: { paddingHorizontal: Spacing.three, marginBottom: Spacing.three },
  risingLine: { overflow: 'hidden' },
  heroAction: { gap: Spacing.two },
  heroFrame: { borderRadius: Radius.lg, overflow: 'hidden' },
  heroPhoto: { width: '100%', aspectRatio: 1.1 },
  valueProps: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, marginTop: Spacing.two },
  // Two per row: each takes half of what is left after the gap.
  valueProp: { flexBasis: '45%', flexGrow: 1, gap: Spacing.two, padding: Spacing.three, borderRadius: Radius.md },
  dishes: { paddingHorizontal: Spacing.three, paddingBottom: Spacing.three },
  dishGap: { width: Spacing.two },
  dish: { width: 220, borderRadius: Radius.lg, padding: Spacing.three, gap: Spacing.one },
  dishPhoto: { width: '100%', height: 160, marginBottom: Spacing.two },
  panelTitle: { marginBottom: Spacing.two },
  step: { flexDirection: 'row', gap: Spacing.three, paddingVertical: Spacing.three, borderTopWidth: 1 },
  stepNumber: { width: 36, height: 36, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  stepText: { flex: 1, gap: Spacing.one },
  faq: { borderBottomWidth: 1 },
  faqQuestion: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.three },
  faqAnswer: { overflow: 'hidden' },
  faqAnswerText: { position: 'absolute', top: 0, start: 0, end: 0, paddingBottom: Spacing.three },
  closing: { gap: Spacing.three },
});
