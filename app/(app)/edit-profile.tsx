import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AvatarPicker } from '../../components/AvatarPicker';
import { Button } from '../../components/Button';
import { FormField } from '../../components/FormField';
import { updateMyProfile, uploadAvatar } from '../../lib/api';
import { requestCurrentLocation } from '../../lib/location';
import { useAppStore } from '../../store/useAppStore';

export default function EditProfileScreen() {
  const user = useAppStore((s) => s.myProfile);
  const setMyProfile = useAppStore((s) => s.setMyProfile);

  const [name, setName] = useState(user?.name ?? '');
  const [title, setTitle] = useState(user?.title ?? '');
  const [location, setLocation] = useState(user?.location ?? '');
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(
    user?.latitude != null && user?.longitude != null
      ? { latitude: user.latitude, longitude: user.longitude }
      : null,
  );
  const [bio, setBio] = useState(user?.bio ?? '');
  const [tagsText, setTagsText] = useState(user?.tags.join(', ') ?? '');
  const [photoUri, setPhotoUri] = useState<string | null>(user?.image_url ?? null);
  const [isNewPhoto, setIsNewPhoto] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  if (!user) return null;

  const canSave = name.trim() && title.trim() && !isSaving;

  const handleUpdateLocation = async () => {
    setIsLocating(true);
    try {
      const result = await requestCurrentLocation();
      if (!result) {
        Alert.alert(
          'Location permission needed',
          'Enable location access in your device settings to update this.',
        );
        return;
      }
      setCoords(result.coords);
      if (result.label) setLocation(result.label);
    } finally {
      setIsLocating(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const tags = tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const imageUrl =
        isNewPhoto && photoUri && user.user_id
          ? await uploadAvatar(user.user_id, photoUri)
          : undefined;

      const updated = await updateMyProfile(user.id, {
        name: name.trim(),
        title: title.trim(),
        bio: bio.trim(),
        location: location.trim(),
        latitude: coords?.latitude,
        longitude: coords?.longitude,
        tags,
        image_url: imageUrl,
      });
      setMyProfile(updated);
      router.back();
    } catch (error: any) {
      Alert.alert('Could not save', error.message ?? 'Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerClassName="px-6 pb-8 pt-4" keyboardShouldPersistTaps="handled">
          <Text className="text-2xl font-extrabold text-ink-900">Edit Profile</Text>

          <View className="mt-5 gap-4 rounded-3xl border border-ink-100 bg-white p-6">
            <View className="items-center pb-1">
              <AvatarPicker
                uri={photoUri}
                onPick={(uri) => {
                  setPhotoUri(uri);
                  setIsNewPhoto(true);
                }}
              />
            </View>

            <FormField label="Full Name" placeholder="Jamie Rivera" value={name} onChangeText={setName} />
            <FormField
              label="Title"
              placeholder="Stanford · Class of 2026"
              value={title}
              onChangeText={setTitle}
            />

            <View className="gap-2">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-semibold text-ink-900">Location</Text>
                <Pressable onPress={handleUpdateLocation} disabled={isLocating} className="flex-row items-center gap-1">
                  {isLocating ? (
                    <ActivityIndicator size="small" color="#3562f6" />
                  ) : (
                    <Ionicons name="locate" size={14} color="#3562f6" />
                  )}
                  <Text className="text-xs font-semibold text-brand-500">Use Current Location</Text>
                </Pressable>
              </View>
              <TextInput
                placeholder="San Francisco, CA"
                placeholderTextColor="#a7aab3"
                value={location}
                onChangeText={setLocation}
                className="rounded-xl border border-ink-100 px-4 py-3.5 text-base text-ink-900"
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-semibold text-ink-900">Bio</Text>
              <TextInput
                placeholder="A couple sentences about what you're looking for."
                placeholderTextColor="#a7aab3"
                multiline
                numberOfLines={4}
                value={bio}
                onChangeText={setBio}
                className="min-h-[110px] rounded-xl border border-ink-100 px-4 py-3.5 text-base text-ink-900"
                textAlignVertical="top"
              />
            </View>

            <FormField
              label="Tags"
              placeholder="Product, Fundraising, Design"
              value={tagsText}
              onChangeText={setTagsText}
            />
            <Text className="-mt-2 text-xs text-ink-500">Separate tags with commas</Text>
          </View>

          <View className="mt-6 gap-3">
            <Button
              label={isSaving ? 'Saving...' : 'Save Changes'}
              disabled={!canSave}
              className={!canSave ? 'opacity-40' : ''}
              onPress={handleSave}
            />
            <Button label="Cancel" variant="ghost" onPress={() => router.back()} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
