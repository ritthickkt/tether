import { Text, TextInput, View, type TextInputProps } from 'react-native';

type FormFieldProps = TextInputProps & {
  label: string;
  action?: React.ReactNode;
};

export function FormField({ label, action, ...props }: FormFieldProps) {
  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-semibold text-ink-900">{label}</Text>
        {action}
      </View>
      <TextInput
        placeholderTextColor="#a7aab3"
        className="rounded-xl border border-ink-100 px-4 py-3.5 text-base text-ink-900"
        {...props}
      />
    </View>
  );
}
