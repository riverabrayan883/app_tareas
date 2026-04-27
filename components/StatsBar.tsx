// components/StatsBar.tsx
import React from 'react';
import { View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export function StatsBar({
  total,
  completed,
  pending,
}: {
  total: number;
  completed: number;
  pending: number;
}) {
  const pct = total > 0 ? (completed / total) * 100 : 0;

  const stats = [
    { label: 'Total', value: total, className: 'text-dim dark:text-dim' },
    { label: 'Active', value: pending, className: 'text-accent dark:text-accent' },
    { label: 'Done', value: completed, className: 'text-ok dark:text-ok' },
    { label: 'Progress', value: `${Math.round(pct)}%`, className: 'text-warn dark:text-warn' },
  ];

  return (
    <View className="mt-4 rounded-2xl border border-border bg-card p-4 dark:border-border dark:bg-card">
      
      <View className="mb-3 flex-row justify-between">
        {stats.map((s) => (
          <View key={s.label} className="items-center">
            <Text className={`text-2xl font-extrabold ${s.className}`}>{s.value}</Text>
            <Text className="mt-0.5 text-xs text-muted dark:text-muted">{s.label}</Text>
          </View>
        ))}
      </View>

    
      <View className="bg-panel dark:bg-panel h-1.5 overflow-hidden rounded-full">
        <LinearGradient
          colors={['#7c6af7', '#a78bfa']}
          start={[0, 0]}
          end={[1, 0]}
          style={{ height: '100%', width: `${Math.max(pct, pct > 0 ? 4 : 0)}%`, borderRadius: 999 }}
        />
      </View>
    </View>
  );
}
