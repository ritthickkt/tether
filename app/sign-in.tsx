import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { FormField } from '../components/FormField';
import { Wordmark } from '../components/Wordmark';
import { useAuth } from '../hooks/useAuth';
import { getMyProfile } from '../lib/api';
import { signInWithOAuthProvider, type OAuthProvider } from '../lib/oauth';
import { useAppStore } from '../store/useAppStore';

export default function SignIn() {
  const { signIn } = useAuth();
  const setMyProfile = useAppStore((s) => s.setMyProfile);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | null>(null);

  const routeAfterAuth = async () => {
    const profile = await getMyProfile();
    if (profile) {
      setMyProfile(profile);
      router.replace('/(app)/discover');
    } else {
      router.replace('/onboarding/role');
    }
  };

  const handleSignIn = async () => {
    setIsSubmitting(true);
    try {
      const { error } = await signIn(email, password);
      if (error) throw error;
      await routeAfterAuth();
    } catch (error: any) {
      Alert.alert('Couldn’t sign in', error.message ?? 'Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOAuth = async (provider: OAuthProvider) => {
    setOauthLoading(provider);
    try {
      const session = await signInWithOAuthProvider(provider);
      if (session) await routeAfterAuth();
    } catch (error: any) {
      Alert.alert('Couldn’t sign in', error.message ?? 'Please try again.');
    } finally {
      setOauthLoading(null);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="flex-1 px-6 pt-6">
        <Wordmark />

        <View className="mt-8 gap-6 rounded-3xl border border-ink-100 bg-white p-6">
          <Text className="text-2xl font-extrabold text-ink-900">Welcome Back.</Text>

          <View className="gap-4">
            <FormField
              label="Email Address"
              placeholder="name@company.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <FormField
              label="Password"
              placeholder="Your password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              action={<Text className="text-xs font-semibold text-brand-500">Forgot Password?</Text>}
            />
          </View>

          <Button
            label={isSubmitting ? 'Signing in...' : 'Continue'}
            disabled={!email || !password || isSubmitting}
            className={!email || !password || isSubmitting ? 'opacity-40' : ''}
            onPress={handleSignIn}
          />

          <View className="flex-row items-center gap-3">
            <View className="h-px flex-1 bg-ink-100" />
            <Text className="text-xs font-semibold text-ink-500">OR</Text>
            <View className="h-px flex-1 bg-ink-100" />
          </View>

          <View className="gap-3">
            <Button
              label={oauthLoading === 'google' ? 'Opening Google...' : 'Continue with Google'}
              variant="ghost"
              disabled={!!oauthLoading}
              className={oauthLoading ? 'opacity-40' : ''}
              onPress={() => handleOAuth('google')}
            />
            <Button
              label={oauthLoading === 'linkedin_oidc' ? 'Opening LinkedIn...' : 'Continue with LinkedIn'}
              variant="ghost"
              disabled={!!oauthLoading}
              className={oauthLoading ? 'opacity-40' : ''}
              onPress={() => handleOAuth('linkedin_oidc')}
            />
          </View>
        </View>

        <View className="flex-row justify-center gap-1 pt-6">
          <Text className="text-sm text-ink-500">Don't have an account?</Text>
          <Text className="text-sm font-bold text-brand-500" onPress={() => router.push('/onboarding/role')}>
            Sign Up
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
