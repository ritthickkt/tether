import { Text, View } from 'react-native';

export function Tag({ label }: { label: string }) {
  return (
    <View className="rounded-full bg-brand-50 px-3 py-1.5">
      <Text className="text-xs font-semibold text-brand-700">{label}</Text>
    </View>
  );
}
