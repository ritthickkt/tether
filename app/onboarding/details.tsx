import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { ProgressBar } from '../../components/ProgressBar';
import { Wordmark } from '../../components/Wordmark';
import { useAuth } from '../../hooks/useAuth';
import { createMyProfile, uploadAvatar } from '../../lib/api';
import { requestCurrentLocation } from '../../lib/location';
import { roleToDbRole, useAppStore } from '../../store/useAppStore';

export default function OnboardingDetailsScreen() {
  const draft = useAppStore((s) => s.onboarding);
  const setOnboardingFields = useAppStore((s) => s.setOnboardingFields);
  const resetOnboarding = useAppStore((s) => s.resetOnboarding);
  const setMyProfile = useAppStore((s) => s.setMyProfile);
  const { signUp, session: existingSession } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isStartup = draft.role === 'startup';

  const handleSubmit = async () => {
    if (!draft.role) return;
    setIsSubmitting(true);
    try {
      // A session already exists if the user arrived via Google/LinkedIn
      // OAuth on the Sign In screen — skip creating a new email/password
      // account and just finish setting up their profile.
      let userId = existingSession?.user.id;

      if (!userId) {
        const { data, error } = await signUp(draft.email, draft.password);
        if (error) throw error;

        if (!data.session) {
          Alert.alert(
            'Check your email',
            'We sent you a confirmation link. Sign in once your email is confirmed to finish setting up your profile.',
          );
          router.replace('/sign-in');
          return;
        }
        userId = data.session.user.id;
      }

      const location = await requestCurrentLocation();
      const imageUrl = draft.photoUri
        ? await uploadAvatar(userId, draft.photoUri).catch(() => undefined)
        : undefined;

      const profile = await createMyProfile({
        name: draft.name,
        role: roleToDbRole(draft.role),
        title: draft.title,
        bio: draft.bio,
        location: location?.label,
        latitude: location?.coords.latitude,
        longitude: location?.coords.longitude,
        image_url: imageUrl,
      });
      setMyProfile(profile);
      resetOnboarding();
      router.replace('/(app)/discover');
    } catch (error: any) {
      Alert.alert('Something went wrong', error.message ?? 'Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="flex-1 px-6 pt-6">
        <Wordmark />

        <View className="mt-8 gap-6 rounded-3xl border border-ink-100 bg-white p-6">
          <ProgressBar step={3} steps={3} />

          <View className="gap-1">
            <Text className="text-2xl font-extrabold text-ink-900">
              {isStartup ? "What's the pitch?" : "What's your story?"}
            </Text>
            <Text className="text-sm text-ink-500">
              {isStartup
                ? "In a couple sentences, what are you building and who you're hiring for."
                : 'A couple sentences on what you want to build next.'}
            </Text>
          </View>

          <View className="gap-2">
            <Text className="text-sm font-semibold text-ink-900">Bio</Text>
            <TextInput
              placeholder={
                isStartup
                  ? 'Building the future of async video collaboration. Looking for a technical first hire.'
                  : 'Looking for an early-stage startup to join as a founding engineer.'
              }
              placeholderTextColor="#a7aab3"
              multiline
              numberOfLines={4}
              value={draft.bio}
              onChangeText={(bio) => setOnboardingFields({ bio })}
              className="min-h-[110px] rounded-xl border border-ink-100 px-4 py-3.5 text-base text-ink-900"
              textAlignVertical="top"
            />
          </View>

          <Button
            label={isSubmitting ? 'Creating account...' : 'Enter Tether'}
            disabled={!draft.bio || isSubmitting}
            className={!draft.bio || isSubmitting ? 'opacity-40' : ''}
            onPress={handleSubmit}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
