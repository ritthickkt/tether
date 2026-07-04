import { Text, type TextProps } from 'react-native';

type WordmarkProps = TextProps & { size?: 'lg' | 'md' };

const sizeStyles = {
  lg: 'text-3xl',
  md: 'text-2xl',
};

export function Wordmark({ size = 'lg', ...props }: WordmarkProps) {
  return (
    <Text
      className={`text-center text-ink-900 ${sizeStyles[size]}`}
      style={{ fontFamily: 'Georgia', fontWeight: '700' }}
      {...props}
    >
      Tether
    </Text>
  );
}
