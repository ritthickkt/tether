import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import type { DbProfile } from '../lib/api';
import { RoleBadge } from './RoleBadge';
import { Tag } from './Tag';

const SWIPE_THRESHOLD = 120;

export function SwipeCard({
  profile,
  onSwiped,
  isTop,
  distanceMiles,
}: {
  profile: DbProfile;
  onSwiped: (direction: 'like' | 'pass') => void;
  isTop: boolean;
  distanceMiles?: number | null;
}) {
  const { width } = useWindowDimensions();
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const pan = Gesture.Pan()
    .enabled(isTop)
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      if (Math.abs(event.translationX) > SWIPE_THRESHOLD) {
        const direction = event.translationX > 0 ? 'like' : 'pass';
        translateX.value = withTiming(direction === 'like' ? width * 1.5 : -width * 1.5, {
          duration: 250,
        });
        runOnJS(onSwiped)(direction);
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const cardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(translateX.value, [-width, 0, width], [-12, 0, 12]);
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  const likeStampStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [20, SWIPE_THRESHOLD], [0, 1]),
  }));

  const passStampStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_THRESHOLD, -20], [1, 0]),
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={cardStyle}
        className="absolute h-full w-full overflow-hidden rounded-[32px] border border-ink-100 bg-white shadow-lg"
      >
        <Image
          source={{ uri: profile.image_url ?? undefined }}
          contentFit="cover"
          style={{ width: '100%', height: '58%', backgroundColor: '#e9eaee' }}
        />

        <Animated.View
          style={likeStampStyle}
          className="absolute left-6 top-10 -rotate-12 rounded-lg border-4 border-brand-500 px-3 py-1"
        >
          <Text className="text-2xl font-extrabold text-brand-500">LIKE</Text>
        </Animated.View>
        <Animated.View
          style={passStampStyle}
          className="absolute right-6 top-10 rotate-12 rounded-lg border-4 border-ink-500 px-3 py-1"
        >
          <Text className="text-2xl font-extrabold text-ink-500">PASS</Text>
        </Animated.View>

        <View className="flex-1 gap-3 p-5">
          <View className="flex-row items-center justify-between">
            <Text className="text-2xl font-extrabold text-ink-900">
              {profile.name}, {profile.age}
            </Text>
            <RoleBadge role={profile.role} />
          </View>
          <Text className="text-sm font-semibold text-brand-600">{profile.title}</Text>
          {(!!profile.location || distanceMiles != null) && (
            <View className="flex-row items-center gap-1">
              <Ionicons name="location-outline" size={13} color="#6b6e78" />
              <Text className="text-xs text-ink-500">
                {[
                  profile.location || null,
                  distanceMiles != null ? `${Math.round(distanceMiles)} mi away` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
            </View>
          )}
          <Text className="text-sm leading-5 text-ink-500" numberOfLines={3}>
            {profile.bio}
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {profile.tags.map((tag) => (
              <Tag key={tag} label={tag} />
            ))}
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}
