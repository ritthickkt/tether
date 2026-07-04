import '../global.css';

import { StatusBar } from 'expo-status-bar';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Wordmark } from '../components/Wordmark';
import { useAuth } from '../hooks/useAuth';
import { getMyProfile, updatePushToken } from '../lib/api';
import { registerForPushNotifications } from '../lib/notifications';
import { useAppStore } from '../store/useAppStore';

function useProtectedRoute() {
  const { session, isLoading: isAuthLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const setMyProfile = useAppStore((s) => s.setMyProfile);
  const [isProfileChecked, setIsProfileChecked] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!session) {
      setMyProfile(null);
      setHasProfile(false);
      setIsProfileChecked(true);
      return;
    }
    getMyProfile()
      .then((profile) => {
        setMyProfile(profile);
        setHasProfile(!!profile);
        if (profile) {
          registerForPushNotifications()
            .then((token) => {
              if (token) return updatePushToken(profile.id, token);
            })
            .catch(() => {});
        }
      })
      .finally(() => setIsProfileChecked(true));
  }, [session, isAuthLoading]);

  useEffect(() => {
    if (isAuthLoading || !isProfileChecked) return;

    const inAppGroup = segments[0] === '(app)';
    if (!session && inAppGroup) {
      router.replace('/');
    } else if (session && !hasProfile && inAppGroup) {
      router.replace('/onboarding/role');
    } else if (session && hasProfile && !inAppGroup) {
      router.replace('/(app)/discover');
    }
  }, [session, isAuthLoading, isProfileChecked, hasProfile, segments]);

  return isAuthLoading || !isProfileChecked;
}

export default function RootLayout() {
  const isLoading = useProtectedRoute();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        {isLoading ? (
          <View className="flex-1 items-center justify-center gap-4 bg-neutral-50">
            <Wordmark />
            <ActivityIndicator color="#3562f6" />
          </View>
        ) : (
          <Stack screenOptions={{ headerShown: false }} />
        )}
        <StatusBar style="dark" />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
