import { View } from 'react-native';

export function ProgressBar({ step, steps }: { step: number; steps: number }) {
  return (
    <View className="w-full flex-row gap-1.5">
      {Array.from({ length: steps }).map((_, index) => (
        <View
          key={index}
          className={`h-1.5 flex-1 rounded-full ${index < step ? 'bg-brand-500' : 'bg-ink-100'}`}
        />
      ))}
    </View>
  );
}
