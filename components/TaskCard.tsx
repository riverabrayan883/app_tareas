// components/TaskCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';

type Task = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: string;
  category: string;
  createdAt: number;
};

const PRIORITY = {
  high: {
    light: '#ef4444',
    dark: '#f87171',
    bg: 'bg-red-100 dark:bg-red-950/40',
    border: 'border-red-300 dark:border-red-800',
    label: 'HIGH',
  },
  medium: {
    light: '#d97706',
    dark: '#fbbf24',
    bg: 'bg-amber-100 dark:bg-amber-950/40',
    border: 'border-amber-300 dark:border-amber-800',
    label: 'MED',
  },
  low: {
    light: '#10b981',
    dark: '#34d399',
    bg: 'bg-emerald-100 dark:bg-emerald-950/40',
    border: 'border-emerald-300 dark:border-emerald-800',
    label: 'LOW',
  },
} as const;

const GRADIENTS = [
  ['#6366f1', '#8b5cf6'] as const,
  ['#06b6d4', '#3b82f6'] as const,
  ['#ec4899', '#f472b6'] as const,
  ['#10b981', '#34d399'] as const,
  ['#f59e0b', '#ef4444'] as const,
];

function formatRelative(ts: number) {
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function TaskCard({
  task,
  onToggle,
  onDelete,
}: {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const p = PRIORITY[task.priority as keyof typeof PRIORITY] ?? PRIORITY.medium;
  const g = GRADIENTS[task.title.length % GRADIENTS.length];
  const pColor = isDark ? p.dark : p.light;

  return (
    <Pressable
      className={`flex-row items-center overflow-hidden rounded-2xl border border-border bg-card dark:border-border dark:bg-card ${task.completed ? 'opacity-50' : ''} `}
      android_ripple={{ color: 'rgba(124,106,247,0.06)' }}>
      
      <LinearGradient
        colors={g}
        start={[0, 0]}
        end={[0, 1]}
        style={{ width: 5, alignSelf: 'stretch' }}
      />

      
      <TouchableOpacity
        onPress={onToggle}
        className={`mx-3 h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border-2 ${
          task.completed
            ? 'bg-ok dark:bg-ok border-ok dark:border-ok'
            : 'border-border bg-transparent dark:border-border'
        }`}>
        {task.completed && <Ionicons name="checkmark" size={13} color="white" />}
      </TouchableOpacity>

      
      <View className="flex-1 py-4 pr-2">
        <Text
          className={`text-base font-semibold ${task.completed ? 'text-muted line-through dark:text-muted' : 'text-ink dark:text-ink'}`}
          numberOfLines={1}>
          {task.title}
        </Text>
        {!!task.description && (
          <Text className="text-dim dark:text-dim mt-1 text-xs leading-4" numberOfLines={2}>
            {task.description}
          </Text>
        )}
        <View className="mt-2 flex-row items-center gap-2">
          <View className={`rounded-md border px-2 py-0.5 ${p.bg} ${p.border}`}>
            <Text style={{ color: pColor }} className="text-xs font-bold tracking-wide">
              {p.label}
            </Text>
          </View>
          <Text className="text-xs text-muted dark:text-muted">
            {formatRelative(task.createdAt)}
          </Text>
        </View>
      </View>

      
      <TouchableOpacity onPress={onDelete} hitSlop={10} className="p-4 pl-2 opacity-50">
        <MaterialIcons name="delete-outline" size={18} color={isDark ? '#f87171' : '#ef4444'} />
      </TouchableOpacity>
    </Pressable>
  );
}
