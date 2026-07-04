import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AvatarPicker } from '../../components/AvatarPicker';
import { Button } from '../../components/Button';
import { FormField } from '../../components/FormField';
import { ProgressBar } from '../../components/ProgressBar';
import { Wordmark } from '../../components/Wordmark';
import { useAuth } from '../../hooks/useAuth';
import { useAppStore } from '../../store/useAppStore';

export default function OnboardingProfileScreen() {
  const draft = useAppStore((s) => s.onboarding);
  const setOnboardingFields = useAppStore((s) => s.setOnboardingFields);
  const isStartup = draft.role === 'startup';
  // Already signed in means they arrived via Google/LinkedIn OAuth on the
  // Sign In screen — no need to collect (or create) email/password here.
  const { session } = useAuth();
  const hasSession = !!session;

  const canContinue = hasSession
    ? draft.name && draft.title
    : draft.name && draft.title && draft.email && draft.password.length >= 6;

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerClassName="flex-grow px-6 pt-6 pb-8"
          keyboardShouldPersistTaps="handled"
        >
          <Wordmark />

          <View className="mt-8 gap-6 rounded-3xl border border-ink-100 bg-white p-6">
            <ProgressBar step={2} steps={3} />

            <View className="gap-1">
              <Text className="text-2xl font-extrabold text-ink-900">
                {isStartup ? "Tell us about your startup." : 'Tell us about yourself.'}
              </Text>
              <Text className="text-sm text-ink-500">Create your account to get started</Text>
            </View>

            <View className="items-center pb-1">
              <AvatarPicker
                uri={draft.photoUri}
                onPick={(photoUri) => setOnboardingFields({ photoUri })}
              />
            </View>

            <View className="gap-4">
              <FormField
                label={isStartup ? 'Your Name' : 'Full Name'}
                placeholder="Jamie Rivera"
                value={draft.name}
                onChangeText={(name) => setOnboardingFields({ name })}
              />
              <FormField
                label={isStartup ? 'Company & Stage' : 'School & Class Year'}
                placeholder={isStartup ? 'Loomly · Seed' : 'Stanford · Class of 2026'}
                value={draft.title}
                onChangeText={(title) => setOnboardingFields({ title })}
              />
              {!hasSession && (
                <>
                  <FormField
                    label="Email Address"
                    placeholder="name@company.com"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={draft.email}
                    onChangeText={(email) => setOnboardingFields({ email })}
                  />
                  <FormField
                    label="Password"
                    placeholder="At least 6 characters"
                    secureTextEntry
                    value={draft.password}
                    onChangeText={(password) => setOnboardingFields({ password })}
                  />
                </>
              )}
            </View>

            <Button
              label="Continue"
              disabled={!canContinue}
              className={!canContinue ? 'opacity-40' : ''}
              onPress={() => router.push('/onboarding/details')}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
