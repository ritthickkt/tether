import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Pressable, View } from 'react-native';

export function AvatarPicker({
  uri,
  onPick,
  size = 96,
}: {
  uri: string | null;
  onPick: (localUri: string) => void;
  size?: number;
}) {
  const handlePress = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      onPick(result.assets[0].uri);
    }
  };

  return (
    <Pressable onPress={handlePress}>
      <View
        style={{ width: size, height: size, borderRadius: size / 2 }}
        className="items-center justify-center overflow-hidden bg-ink-100"
      >
        {uri ? (
          <Image source={{ uri }} contentFit="cover" style={{ width: size, height: size }} />
        ) : (
          <Ionicons name="person" size={size * 0.5} color="#a7aab3" />
        )}
      </View>
      <View className="absolute -bottom-1 -right-1 h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-brand-500">
        <Ionicons name="camera" size={16} color="white" />
      </View>
    </Pressable>
  );
}
