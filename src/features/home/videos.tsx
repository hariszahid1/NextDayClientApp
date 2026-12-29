import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { Button } from '@/components/button';
import { LoopVideo } from '@/components/media';
import { Reveal } from '@/components/reveal';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';

import { layout, SectionTitle } from './section';

/** "Start your journey": how the meals are made, on video. */
export function CookingVideo() {
  const { t } = useTranslation('home');
  const [near, setNear] = useState(false);

  return (
    <>
      <SectionTitle title={t('video.title')} text={t('video.text')} />
      <Reveal onNearChange={setNear} style={layout.block}>
        <LoopVideo source={require('@/assets/videos/cooking.mp4')} near={near} style={styles.cooking} />
      </Reveal>
      <Reveal style={layout.block}>
        <Button title={t('video.button')} variant="outline" onPress={() => router.navigate('/menu')} />
      </Reveal>
    </>
  );
}

const REVIEW_VIDEOS = [
  require('@/assets/videos/review1.mp4'),
  require('@/assets/videos/review2.mp4'),
  require('@/assets/videos/review3.mp4'),
];

/** Customer reviews: three videos, then three written ones. */
export function Reviews() {
  const theme = useTheme();
  const { t } = useTranslation('home');
  const { isRTL } = useLanguage();
  const { width } = useWindowDimensions();
  const [near, setNear] = useState(false);
  const [sound, setSound] = useState(false);
  // Only one video plays at a time: the one in front.
  const [current, setCurrent] = useState(0);

  const findCurrent = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
    const longest = contentSize.width - layoutMeasurement.width;
    if (longest <= 0) return;
    // React Native always counts from the left; in Arabic the first video is on the right.
    const scrolled = (isRTL ? longest - contentOffset.x : contentOffset.x) / longest;
    setCurrent(Math.round(Math.min(Math.max(scrolled, 0), 1) * (REVIEW_VIDEOS.length - 1)));
  };

  return (
    <>
      <SectionTitle title={t('reviews.title')} />
      <Reveal onNearChange={setNear}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          onScroll={findCurrent}
          scrollEventThrottle={32}
          contentContainerStyle={layout.sideways}>
          {REVIEW_VIDEOS.map((source, index) => (
            <LoopVideo
              key={index}
              source={source}
              near={near}
              playing={index === current}
              sound={{ on: sound, onChange: setSound }}
              style={[styles.review, { width: Math.min(width * 0.62, 300) }]}
            />
          ))}
        </ScrollView>
      </Reveal>
      <Reveal>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={layout.sideways}>
          {t('reviews.items', { returnObjects: true }).map((review) => (
            <View key={review.author} style={[styles.comment, { backgroundColor: theme.surface }]}>
              <ThemedText themeColor="star" accessibilityLabel="5 / 5" style={styles.stars}>
                ★★★★★
              </ThemedText>
              <ThemedText type="subtitle">{review.title}</ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.commentText}>
                {review.text}
              </ThemedText>
              <ThemedText type="defaultBold">{review.author}</ThemedText>
            </View>
          ))}
        </ScrollView>
      </Reveal>
    </>
  );
}

const styles = StyleSheet.create({
  cooking: { width: '100%', aspectRatio: 0.9, borderRadius: Radius.lg },
  review: { aspectRatio: 9 / 16, borderRadius: Radius.lg },
  comment: { width: 290, borderRadius: Radius.lg, padding: Spacing.four, gap: Spacing.two },
  commentText: { flexGrow: 1 }, // keeps the names of all cards on one line
  stars: { fontSize: 18, letterSpacing: 2 },
});
