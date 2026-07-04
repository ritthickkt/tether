import { Pressable, Text, type PressableProps } from 'react-native';

type Variant = 'primary' | 'secondary' | 'ghost';

type ButtonProps = PressableProps & {
  label: string;
  variant?: Variant;
  icon?: React.ReactNode;
};

const containerStyles: Record<Variant, string> = {
  primary: 'bg-brand-500 border border-brand-500 active:bg-brand-600',
  secondary: 'bg-white border border-ink-900 active:bg-ink-100',
  ghost: 'bg-white border border-ink-100 active:bg-ink-100',
};

const labelStyles: Record<Variant, string> = {
  primary: 'text-white',
  secondary: 'text-ink-900',
  ghost: 'text-ink-900',
};

export function Button({ label, variant = 'primary', icon, className, ...props }: ButtonProps & { className?: string }) {
  return (
    <Pressable
      className={`w-full flex-row items-center justify-center gap-2 rounded-2xl px-5 py-4 ${containerStyles[variant]} ${className ?? ''}`}
      {...props}
    >
      {icon}
      <Text className={`text-base font-bold ${labelStyles[variant]}`}>{label}</Text>
    </Pressable>
  );
}
