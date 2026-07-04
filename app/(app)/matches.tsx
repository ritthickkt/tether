import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RoleBadge } from '../../components/RoleBadge';
import { getMatches } from '../../lib/api';
import { useAppStore } from '../../store/useAppStore';

export default function MatchesScreen() {
  const myProfile = useAppStore((s) => s.myProfile);
  const matches = useAppStore((s) => s.matches);
  const setMatches = useAppStore((s) => s.setMatches);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!myProfile) return;
    getMatches(myProfile.id)
      .then(setMatches)
      .catch((error) => Alert.alert('Could not load matches', error.message))
      .finally(() => setIsLoading(false));
  }, [myProfile?.id]);

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-6 pb-4 pt-2">
        <Text className="text-2xl font-extrabold text-ink-900">Matches</Text>
        <Text className="text-sm text-ink-500">
          {matches.length} mutual {matches.length === 1 ? 'match' : 'matches'}
        </Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#3562f6" />
        </View>
      ) : matches.length === 0 ? (
        <View className="flex-1 items-center justify-center gap-2 px-10">
          <Ionicons name="people-outline" size={48} color="#a7aab3" />
          <Text className="text-lg font-bold text-ink-900">No matches yet</Text>
          <Text className="text-center text-sm text-ink-500">
            Keep swiping on Discover to find your first match.
          </Text>
        </View>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerClassName="gap-3 px-6 pb-6"
          columnWrapperClassName="gap-3"
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/(app)/chat/${item.id}`)}
              className="flex-1 overflow-hidden rounded-2xl border border-ink-100 bg-white"
            >
              <Image
                source={{ uri: item.profile.image_url ?? undefined }}
                contentFit="cover"
                style={{ width: '100%', height: 140, backgroundColor: '#e9eaee' }}
              />
              <View className="gap-1 p-3">
                <Text className="text-base font-bold text-ink-900">{item.profile.name}</Text>
                <RoleBadge role={item.profile.role} />
              </View>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}
