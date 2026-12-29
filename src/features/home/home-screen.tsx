import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { router, Stack } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { openBrowserAsync } from 'expo-web-browser';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { PressableScale } from '@/components/pressable-scale';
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

/** Choosing and paying for a plan is not in the app yet, so it opens the website's page. */
const openPlans = () => {
  void openBrowserAsync('https://nextday.sa/plan-selection');
};

export function HomeScreen() {
  const theme = useTheme();
  const { customer, signOut } = useSession();
  const firstName = customer?.name.split(' ')[0];

  const enter = (order: number) =>
    FadeInDown.springify()
      .damping(Motion.enter.damping)
      .stiffness(Motion.enter.stiffness)
      .delay(order * Motion.stagger);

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
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={{ backgroundColor: theme.background }}
        contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Animated.View entering={enter(0)} style={[styles.eyebrow, { backgroundColor: theme.surface }]}>
            <ThemedText type="smallBold" themeColor="textSecondary">
              {customer ? `Welcome back${firstName ? `, ${firstName}` : ''}` : '3-day trial full menu sample'}
            </ThemedText>
          </Animated.View>
          <Animated.View entering={enter(1)}>
            <ThemedText type="hero" accessibilityRole="header">
              <ThemedText type="hero" themeColor="brand">
                Fuel
              </ThemedText>{' '}
              Your Workouts.
            </ThemedText>
          </Animated.View>
          <Animated.View entering={enter(2)}>
            <ThemedText themeColor="textSecondary">
              Create a weekly meal plan that suits your tastes & body needs. Take complete control of your protein and
              calories intake!
            </ThemedText>
          </Animated.View>
          <Animated.View entering={enter(3)} style={styles.heroAction}>
            <Button title="Discover the packages" onPress={openPlans} />
            <ThemedText type="small" themeColor="textSecondary" style={styles.centered}>
              Pause or cancel anytime
            </ThemedText>
          </Animated.View>
        </View>

        <Image source={require('@/assets/images/hero.webp')} style={styles.heroPhoto} contentFit="cover" transition={200} />

        <View style={[styles.valueProps, { backgroundColor: theme.surface }]}>
          {VALUE_PROPS.map((text) => (
            <View key={text} style={styles.valueProp}>
              <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} tintColor={theme.brand} size={16} />
              <ThemedText type="smallBold" style={styles.flex}>
                {text}
              </ThemedText>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <ThemedText type="title">The Menu</ThemedText>
          <ThemedText themeColor="textSecondary">Healthy, macro-focused meals crafted by chefs.</ThemedText>
        </View>
        <FlashList
          horizontal
          data={DISHES}
          keyExtractor={(dish) => dish.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dishes}
          ItemSeparatorComponent={DishGap}
          renderItem={({ item }) => <DishCard dish={item} />}
        />
        <View style={styles.sectionAction}>
          <Button title="View Menu" variant="outline" onPress={() => router.push('/menu')} />
        </View>

        <View style={styles.section}>
          <ThemedText type="title">How it works</ThemedText>
          {STEPS.map((step, index) => (
            <View key={step.title} style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: theme.brand }]}>
                <ThemedText type="defaultBold" themeColor="onBrand">
                  {index + 1}
                </ThemedText>
              </View>
              <View style={styles.flex}>
                <ThemedText type="defaultBold">{step.title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {step.text}
                </ThemedText>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <ThemedText type="title">Frequently Asked Questions</ThemedText>
          {FAQ.map((item) => (
            <FaqRow key={item.question} {...item} />
          ))}
        </View>

        <Animated.View layout={LinearTransition} style={styles.section}>
          <ThemedText type="title">Ready to transform your nutrition?</ThemedText>
          <ThemedText themeColor="textSecondary">Get fully measured, gym-focused meals delivered to your door.</ThemedText>
          <Button title="Start My Plan" onPress={openPlans} />
        </Animated.View>
      </ScrollView>
    </>
  );
}

function DishCard({ dish }: { dish: Dish }) {
  const theme = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      onPress={() => router.push('/menu')}
      style={[styles.dish, { borderColor: theme.border }]}>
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
  return (
    <Animated.View layout={LinearTransition} style={[styles.faq, { borderColor: theme.border }]}>
      <PressableScale
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={styles.faqQuestion}>
        <ThemedText type="defaultBold" style={styles.flex}>
          {question}
        </ThemedText>
        <SymbolView
          name={
            open
              ? { ios: 'chevron.up', android: 'keyboard_arrow_up', web: 'keyboard_arrow_up' }
              : { ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }
          }
          tintColor={theme.textSecondary}
          size={18}
        />
      </PressableScale>
      {open && (
        <Animated.View entering={FadeIn}>
          <ThemedText themeColor="textSecondary">{answer}</ThemedText>
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { textAlign: 'center' },
  logo: { width: 142, height: 16 },
  headerButton: { paddingHorizontal: Spacing.two, paddingVertical: Spacing.one },
  content: { paddingBottom: Spacing.six },
  hero: { padding: Spacing.three, gap: Spacing.three },
  eyebrow: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
  },
  heroAction: { gap: Spacing.two },
  heroPhoto: { width: '100%', aspectRatio: 4 / 3 },
  valueProps: { flexDirection: 'row', flexWrap: 'wrap', padding: Spacing.two },
  valueProp: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: Spacing.two, padding: Spacing.two },
  section: { paddingHorizontal: Spacing.three, paddingTop: Spacing.five, gap: Spacing.three },
  sectionAction: { paddingHorizontal: Spacing.three, paddingTop: Spacing.three },
  dishes: { paddingHorizontal: Spacing.three, paddingTop: Spacing.three },
  dishGap: { width: Spacing.three },
  dish: { width: 200, borderWidth: 1, borderRadius: Radius.md, padding: Spacing.three, gap: Spacing.one },
  dishPhoto: { width: '100%', height: 130, marginBottom: Spacing.two },
  step: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  stepNumber: { width: 40, height: 40, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  faq: { borderWidth: 1, borderRadius: Radius.md, padding: Spacing.three, gap: Spacing.two },
  faqQuestion: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
});
