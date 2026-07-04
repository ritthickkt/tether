import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getMatches, getMessages } from '../../lib/api';
import { useAppStore } from '../../store/useAppStore';

export default function MessagesScreen() {
  const myProfile = useAppStore((s) => s.myProfile);
  const matches = useAppStore((s) => s.matches);
  const setMatches = useAppStore((s) => s.setMatches);
  const messagesByMatchId = useAppStore((s) => s.messagesByMatchId);
  const setMessages = useAppStore((s) => s.setMessages);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!myProfile) return;
    getMatches(myProfile.id)
      .then(async (loadedMatches) => {
        setMatches(loadedMatches);
        await Promise.all(
          loadedMatches.map((match) => getMessages(match.id).then((msgs) => setMessages(match.id, msgs))),
        );
      })
      .catch((error) => Alert.alert('Could not load messages', error.message))
      .finally(() => setIsLoading(false));
  }, [myProfile?.id]);

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-6 pb-4 pt-2">
        <Text className="text-2xl font-extrabold text-ink-900">Messages</Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#3562f6" />
        </View>
      ) : matches.length === 0 ? (
        <View className="flex-1 items-center justify-center gap-2 px-10">
          <Ionicons name="chatbubble-ellipses-outline" size={48} color="#a7aab3" />
          <Text className="text-lg font-bold text-ink-900">No conversations yet</Text>
          <Text className="text-center text-sm text-ink-500">
            Match with someone on Discover to start chatting.
          </Text>
        </View>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={(item) => item.id}
          contentContainerClassName="px-6"
          ItemSeparatorComponent={() => <View className="h-px bg-ink-100" />}
          renderItem={({ item }) => {
            const messages = messagesByMatchId[item.id] ?? [];
            const lastMessage = messages[messages.length - 1];
            return (
              <Pressable
                onPress={() => router.push(`/(app)/chat/${item.id}`)}
                className="flex-row items-center gap-3 py-4"
              >
                <Image
                  source={{ uri: item.profile.image_url ?? undefined }}
                  contentFit="cover"
                  style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#e9eaee' }}
                />
                <View className="flex-1 gap-0.5">
                  <Text className="text-base font-bold text-ink-900">{item.profile.name}</Text>
                  <Text className="text-sm text-ink-500" numberOfLines={1}>
                    {lastMessage ? lastMessage.body : 'Say hi!'}
                  </Text>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}
