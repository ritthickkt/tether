import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconButton } from '../../components/IconButton';
import { SwipeCard } from '../../components/SwipeCard';
import { Wordmark } from '../../components/Wordmark';
import { getDiscoverQueue, recordSwipe } from '../../lib/api';
import { distanceInMiles } from '../../lib/location';
import { useAppStore } from '../../store/useAppStore';

const DISTANCE_OPTIONS: { label: string; value: number | null }[] = [
  { label: '10 mi', value: 10 },
  { label: '25 mi', value: 25 },
  { label: '50 mi', value: 50 },
  { label: '100 mi', value: 100 },
  { label: 'Anywhere', value: null },
];

export default function DiscoverScreen() {
  const myProfile = useAppStore((s) => s.myProfile);
  const queue = useAppStore((s) => s.queue);
  const setQueue = useAppStore((s) => s.setQueue);
  const removeFromQueue = useAppStore((s) => s.removeFromQueue);
  const maxDistanceMiles = useAppStore((s) => s.maxDistanceMiles);
  const setMaxDistanceMiles = useAppStore((s) => s.setMaxDistanceMiles);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!myProfile) return;
    getDiscoverQueue(myProfile.id)
      .then(setQueue)
      .catch((error) => Alert.alert('Could not load profiles', error.message))
      .finally(() => setIsLoading(false));
  }, [myProfile?.id]);

  const myCoords =
    myProfile?.latitude != null && myProfile?.longitude != null
      ? { latitude: myProfile.latitude, longitude: myProfile.longitude }
      : null;

  const withDistance = useMemo(
    () =>
      queue.map((profile) => ({
        profile,
        distance:
          myCoords && profile.latitude != null && profile.longitude != null
            ? distanceInMiles(myCoords, { latitude: profile.latitude, longitude: profile.longitude })
            : null,
      })),
    [queue, myCoords?.latitude, myCoords?.longitude],
  );

  const filteredAndSorted = useMemo(() => {
    const filtered = withDistance.filter(
      ({ distance }) => maxDistanceMiles == null || distance == null || distance <= maxDistanceMiles,
    );
    return filtered.sort((a, b) => {
      if (a.distance == null) return 1;
      if (b.distance == null) return -1;
      return a.distance - b.distance;
    });
  }, [withDistance, maxDistanceMiles]);

  const visible = filteredAndSorted.slice(0, 3);

  const handleSwipe = async (profileId: string, direction: 'like' | 'pass') => {
    removeFromQueue(profileId);
    if (!myProfile) return;
    try {
      const result = await recordSwipe(profileId, direction);
      if (result.matched) {
        Alert.alert("It's a match!", 'You can now message each other.');
      }
    } catch (error: any) {
      Alert.alert('Something went wrong', error.message ?? 'Please try again.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="items-center pt-2">
        <Wordmark size="md" />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 px-6 py-3"
      >
        {DISTANCE_OPTIONS.map((option) => {
          const isActive = maxDistanceMiles === option.value;
          return (
            <Pressable
              key={option.label}
              onPress={() => setMaxDistanceMiles(option.value)}
              className={`rounded-full border px-4 py-2 ${
                isActive ? 'border-brand-500 bg-brand-500' : 'border-ink-100 bg-white'
              }`}
            >
              <Text className={`text-xs font-semibold ${isActive ? 'text-white' : 'text-ink-700'}`}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View className="flex-1 px-6 pb-4">
        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color="#3562f6" />
          </View>
        ) : visible.length === 0 ? (
          <View className="flex-1 items-center justify-center gap-2">
            <Ionicons name="checkmark-done-circle" size={48} color="#3562f6" />
            <Text className="text-lg font-bold text-ink-900">You're all caught up</Text>
            <Text className="text-center text-sm text-ink-500">
              Try widening your distance filter, or check back later for new founders and
              graduates.
            </Text>
          </View>
        ) : (
          <View className="flex-1">
            {visible
              .map(({ profile, distance }, index) => (
                <SwipeCard
                  key={profile.id}
                  profile={profile}
                  distanceMiles={distance}
                  isTop={index === 0}
                  onSwiped={(direction) => handleSwipe(profile.id, direction)}
                />
              ))
              .reverse()}
          </View>
        )}
      </View>

      {!isLoading && visible.length > 0 && (
        <View className="flex-row items-center justify-center gap-6 pb-6">
          <IconButton
            className="border-ink-100 bg-white"
            onPress={() => handleSwipe(visible[0].profile.id, 'pass')}
          >
            <Ionicons name="close" size={28} color="#6b6e78" />
          </IconButton>
          <IconButton
            className="border-brand-500 bg-brand-500"
            onPress={() => handleSwipe(visible[0].profile.id, 'like')}
          >
            <Ionicons name="heart" size={26} color="white" />
          </IconButton>
        </View>
      )}
    </SafeAreaView>
  );
}
