import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { ProgressBar } from '../../components/ProgressBar';
import { Wordmark } from '../../components/Wordmark';
import { useAppStore, type OnboardingRole } from '../../store/useAppStore';

const roles: { key: OnboardingRole; title: string; subtitle: string }[] = [
  { key: 'graduate', title: 'I am a Graduate', subtitle: 'Searching for my next big break.' },
  { key: 'startup', title: 'I am a Startup', subtitle: 'Looking to hire founding talent.' },
];

export default function OnboardingRoleScreen() {
  const role = useAppStore((s) => s.onboarding.role);
  const setOnboardingRole = useAppStore((s) => s.setOnboardingRole);

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="flex-1 px-6 pt-6">
        <Wordmark />

        <View className="mt-8 gap-6 rounded-3xl border border-ink-100 bg-white p-6">
          <ProgressBar step={1} steps={3} />

          <View className="gap-1">
            <Text className="text-2xl font-extrabold text-ink-900">How are you joining?</Text>
            <Text className="text-sm text-ink-500">
              Select the profile that fits your journey
            </Text>
          </View>

          <View className="gap-3">
            {roles.map((r) => {
              const isSelected = role === r.key;
              return (
                <Pressable
                  key={r.key}
                  onPress={() => setOnboardingRole(r.key)}
                  className={`rounded-2xl border p-4 ${
                    isSelected ? 'border-brand-500 bg-brand-50' : 'border-ink-100 bg-white'
                  }`}
                >
                  <Text className="text-base font-bold text-ink-900">{r.title}</Text>
                  <Text className="mt-0.5 text-sm text-ink-500">{r.subtitle}</Text>
                </Pressable>
              );
            })}
          </View>

          <Button
            label="Continue"
            disabled={!role}
            className={!role ? 'opacity-40' : ''}
            onPress={() => router.push('/onboarding/profile')}
          />

          <Text className="text-center text-xs leading-5 text-ink-500">
            By clicking "Continue", you agree to our Terms of Service and Privacy Policy. We
            keep your data secure.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
