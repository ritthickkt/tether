import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { Wordmark } from '../components/Wordmark';

export default function Landing() {
  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="flex-1 px-6">
        <View className="items-center pt-6">
          <Wordmark />
        </View>

        <View className="flex-1 justify-center gap-4">
          <Text className="text-5xl font-extrabold leading-[52px] text-ink-900">
            The ground floor starts here.
          </Text>
          <Text className="text-base leading-6 text-ink-500">
            Where elite graduates meet early-stage startups. Tether is the high-velocity
            networking platform built for the next generation of founders and founding
            employees.
          </Text>
        </View>

        <View className="gap-3 pb-6">
          <Button label="Get Started" onPress={() => router.push('/onboarding/role')} />
          <Button label="Sign In" variant="secondary" onPress={() => router.push('/sign-in')} />
        </View>
      </View>
    </SafeAreaView>
  );
}
