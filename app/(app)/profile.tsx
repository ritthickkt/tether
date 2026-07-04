import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { RoleBadge } from '../../components/RoleBadge';
import { Tag } from '../../components/Tag';
import { useAuth } from '../../hooks/useAuth';
import { useAppStore } from '../../store/useAppStore';

export default function ProfileScreen() {
  const user = useAppStore((s) => s.myProfile);
  const setMyProfile = useAppStore((s) => s.setMyProfile);
  const { signOut } = useAuth();

  if (!user) return null;

  const handleSignOut = async () => {
    await signOut();
    setMyProfile(null);
    router.replace('/');
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <ScrollView contentContainerClassName="px-6 pb-8 pt-2" showsVerticalScrollIndicator={false}>
        <Text className="text-2xl font-extrabold text-ink-900">Your Profile</Text>

        <View className="mt-5 items-center gap-3 rounded-3xl border border-ink-100 bg-white p-6">
          <Image
            source={{ uri: user.image_url ?? undefined }}
            contentFit="cover"
            style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: '#e9eaee' }}
          />
          <Text className="text-xl font-extrabold text-ink-900">{user.name}</Text>
          <RoleBadge role={user.role} />
          <Text className="text-sm font-semibold text-brand-600">{user.title}</Text>

          {!!user.location && (
            <View className="flex-row items-center gap-1 pt-1">
              <Ionicons name="location-outline" size={14} color="#6b6e78" />
              <Text className="text-sm text-ink-500">{user.location}</Text>
            </View>
          )}

          <Text className="pt-2 text-center text-sm leading-5 text-ink-700">{user.bio}</Text>

          <View className="flex-row flex-wrap justify-center gap-2 pt-2">
            {user.tags.map((tag) => (
              <Tag key={tag} label={tag} />
            ))}
          </View>
        </View>

        <View className="mt-6 gap-3">
          <Button
            label="Edit Profile"
            variant="secondary"
            onPress={() => router.push('/(app)/edit-profile')}
          />
          <Button label="Sign Out" variant="ghost" onPress={handleSignOut} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
