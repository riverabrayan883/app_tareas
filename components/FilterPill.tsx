// components/FilterPill.tsx
import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export function FilterPill({
  label,
  count,
  active,
  onPress,
}: {
  label: string;
  count?: number;
  active: boolean;
  onPress: () => void;
}) {
  if (active) {
    return (
      <TouchableOpacity onPress={onPress} className="mr-2" activeOpacity={0.8}>
        <LinearGradient
          colors={['#7c6af7', '#5a4fd4']}
          start={[0, 0]}
          end={[1, 0]}
          className="flex-row items-center rounded-full px-4 py-2">
          <Text className="text-sm font-semibold text-white">{label}</Text>
          {count !== undefined && (
            <View className="ml-2 rounded-full bg-white/25 px-1.5 py-0.5">
              <Text className="text-xs font-bold text-white">{count}</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      className="mr-2 flex-row items-center rounded-full border border-border bg-card px-4 py-2 dark:border-border dark:bg-card"
      activeOpacity={0.75}>
      <Text className="text-dim dark:text-dim text-sm font-semibold">{label}</Text>
      {count !== undefined && (
        <View className="bg-panel dark:bg-panel ml-2 rounded-full px-1.5 py-0.5">
          <Text className="text-xs font-bold text-muted dark:text-muted">{count}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
