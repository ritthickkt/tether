import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { blockProfile, getMessages, reportProfile, sendMessage, subscribeToMessages } from '../../../lib/api';
import { useAppStore } from '../../../store/useAppStore';

export default function ChatScreen() {
  const { id: matchId } = useLocalSearchParams<{ id: string }>();
  const myProfile = useAppStore((s) => s.myProfile);
  const match = useAppStore((s) => s.matches.find((m) => m.id === matchId));
  const messages = useAppStore((s) => s.messagesByMatchId[matchId] ?? []);
  const setMessages = useAppStore((s) => s.setMessages);
  const appendMessage = useAppStore((s) => s.appendMessage);
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getMessages(matchId)
      .then((msgs) => setMessages(matchId, msgs))
      .finally(() => setIsLoading(false));

    return subscribeToMessages(matchId, (message) => appendMessage(matchId, message));
  }, [matchId]);

  if (!match || !myProfile) return null;

  const reportReasons = ['Spam', 'Inappropriate messages', 'Fake profile', 'Other'];

  const handleReport = () => {
    Alert.alert('Report ' + match.profile.name, 'What is the issue?', [
      ...reportReasons.map((reason) => ({
        text: reason,
        onPress: async () => {
          try {
            await reportProfile(myProfile.id, match.profile.id, reason);
            Alert.alert('Report submitted', 'Thanks for letting us know.');
          } catch (error: any) {
            Alert.alert('Could not submit report', error.message ?? 'Please try again.');
          }
        },
      })),
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleBlock = () => {
    Alert.alert(
      `Block ${match.profile.name}?`,
      'You will no longer see each other on Tether.',
      [
        {
          text: 'Block',
          style: 'destructive',
          onPress: async () => {
            try {
              await blockProfile(myProfile.id, match.profile.id);
              router.back();
            } catch (error: any) {
              Alert.alert('Could not block', error.message ?? 'Please try again.');
            }
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  };

  const handleMenu = () => {
    Alert.alert(match.profile.name, undefined, [
      { text: 'Report', onPress: handleReport },
      { text: 'Block', style: 'destructive', onPress: handleBlock },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleSend = async () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    try {
      await sendMessage(matchId, myProfile.id, text);
    } catch (error: any) {
      Alert.alert('Message not sent', error.message ?? 'Please try again.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="flex-row items-center gap-3 border-b border-ink-100 px-4 py-3">
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-back" size={26} color="#0b0c0f" />
        </Pressable>
        <Image
          source={{ uri: match.profile.image_url ?? undefined }}
          contentFit="cover"
          style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#e9eaee' }}
        />
        <Text className="flex-1 text-base font-bold text-ink-900">{match.profile.name}</Text>
        <Pressable onPress={handleMenu} hitSlop={12}>
          <Ionicons name="ellipsis-horizontal" size={22} color="#0b0c0f" />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color="#3562f6" />
          </View>
        ) : (
          <FlatList
            data={messages}
            keyExtractor={(item) => item.id}
            contentContainerClassName="gap-3 px-4 py-4"
            renderItem={({ item }) => {
              const fromMe = item.sender_profile_id === myProfile.id;
              return (
                <View className={`max-w-[80%] ${fromMe ? 'self-end items-end' : 'self-start items-start'}`}>
                  <View
                    className={`rounded-2xl px-4 py-3 ${
                      fromMe ? 'bg-brand-500' : 'border border-ink-100 bg-white'
                    }`}
                  >
                    <Text className={fromMe ? 'text-white' : 'text-ink-900'}>{item.body}</Text>
                  </View>
                  <Text className="mt-1 text-xs text-ink-300">
                    {new Date(item.created_at).toLocaleTimeString([], {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              );
            }}
            ListEmptyComponent={
              <View className="items-center pt-16">
                <Text className="text-sm text-ink-500">
                  You matched with {match.profile.name}. Say hi!
                </Text>
              </View>
            }
          />
        )}

        <View className="flex-row items-center gap-2 border-t border-ink-100 px-4 py-3">
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Message..."
            placeholderTextColor="#a7aab3"
            className="flex-1 rounded-full border border-ink-100 px-4 py-2.5 text-base text-ink-900"
            onSubmitEditing={handleSend}
          />
          <Pressable
            onPress={handleSend}
            className="h-10 w-10 items-center justify-center rounded-full bg-brand-500"
          >
            <Ionicons name="arrow-up" size={20} color="white" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
