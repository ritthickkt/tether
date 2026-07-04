import { Text, View } from 'react-native';

import type { Role } from '../lib/api';

export function RoleBadge({ role }: { role: Role }) {
  const isFounder = role === 'Founder';
  return (
    <View className={`self-start rounded-full px-3 py-1 ${isFounder ? 'bg-ink-900' : 'bg-brand-500'}`}>
      <Text className="text-xs font-bold uppercase tracking-wide text-white">{role}</Text>
    </View>
  );
}
