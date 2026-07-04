import { Pressable, type PressableProps } from 'react-native';

type IconButtonProps = PressableProps & {
  className?: string;
  children: React.ReactNode;
};

export function IconButton({ className, children, ...props }: IconButtonProps) {
  return (
    <Pressable
      className={`h-16 w-16 items-center justify-center rounded-full border ${className ?? ''}`}
      {...props}
    >
      {children}
    </Pressable>
  );
}
