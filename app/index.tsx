import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useStore } from '@livestore/react';
import { queries, events } from '@/livestore';
import { filterBySearch } from '@/livestore/queries'; 

import { TaskCard } from '@/components/TaskCard';
import { StatsBar } from '@/components/StatsBar';
import { FilterPill } from '@/components/FilterPill';
import { AddTaskModal } from '@/components/AddTaskModal';
import { SeedData } from '@/components/SeedData';

type Filter = 'all' | 'pending' | 'completed' | 'high';

export default function HomeScreen() {
  const [filter, setFilter] = useState<Filter>('pending');
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { store } = useStore();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  
  const allTasks = store.useQuery(queries.allTasks);
  const pendingTasks = store.useQuery(queries.pendingTasks);
  const completedTasks = store.useQuery(queries.completedTasks);
  const highPriority = store.useQuery(queries.highPriorityTasks);
  const stats = store.useQuery(queries.taskCount);

  const searchResults = useMemo(
    () => filterBySearch([...allTasks], searchQuery),
    [allTasks, searchQuery]
  );
  const totalCount = stats[0]?.total ?? 0;
  const completedCount = stats[0]?.done ?? 0;
  const pendingCount = totalCount - completedCount;

  const filteredData = searchQuery.trim()
    ? searchResults
    : filter === 'pending'
      ? pendingTasks
      : filter === 'completed'
        ? completedTasks
        : filter === 'high'
          ? highPriority
          : allTasks;

  const handleToggle = useCallback(
    (id: string, completed: boolean) => {
      store.commit(
        completed
          ? events.taskUncompleted({ id, updatedAt: Date.now() })
          : events.taskCompleted({ id, updatedAt: Date.now() })
      );
    },
    [store]
  );

  const handleDelete = useCallback(
    (id: string) => {
      Alert.alert('Delete task?', 'This cannot be undone.', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => store.commit(events.taskDeleted({ id })),
        },
      ]);
    },
    [store]
  );

  const filterOptions: { key: Filter; label: string; count?: number }[] = [
    { key: 'pending', label: 'Active', count: pendingCount },
    { key: 'high', label: '🔥 Urgent' },
    { key: 'completed', label: '✅ Done', count: completedCount },
    { key: 'all', label: 'All', count: totalCount },
  ];

  const iconColor = isDark ? '#8888aa' : '#6060a0';

  return (
    <View className="bg-bg dark:bg-bg flex-1">
      <SeedData />

      <SafeAreaView className="bg-bg dark:bg-bg" edges={['top']}>
        
        <View className="flex-row items-center justify-between px-5 pb-1 pt-3">
          <View>
            <Text className="text-xs font-semibold uppercase tracking-widest text-muted dark:text-muted">
              LiveStore · SQLite
            </Text>
            <Text className="text-ink dark:text-ink mt-1 text-3xl font-extrabold">My Tasks</Text>
          </View>
          <TouchableOpacity onPress={() => setShowAddModal(true)} activeOpacity={0.85}>
            <LinearGradient
              colors={['#7c6af7', '#5a4fd4']}
              className="h-12 w-12 items-center justify-center rounded-2xl"
              style={{
                elevation: 8,
                shadowColor: '#7c6af7',
                shadowOpacity: 0.5,
                shadowRadius: 12,
              }}>
              <Ionicons name="add" size={26} color="white" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        
        <View className="px-5">
          <StatsBar total={totalCount} completed={completedCount} pending={pendingCount} />
        </View>

        
        <View className="mx-5 mt-4 h-11 flex-row items-center rounded-2xl border border-border bg-card px-4 dark:border-border dark:bg-card">
          <Ionicons name="search-outline" size={16} color={iconColor} style={{ marginRight: 10 }} />
          <TextInput
            className="text-ink dark:text-ink flex-1 text-sm"
            placeholder="Search tasks..."
            placeholderTextColor={isDark ? '#55556a' : '#9090b8'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            selectionColor="#7c6af7"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={16} color={iconColor} />
            </TouchableOpacity>
          )}
        </View>

        
        {searchQuery.trim().length > 0 && (
          <View className="mx-5 mt-2 flex-row items-center gap-1.5">
            <View className="bg-ok dark:bg-ok h-1.5 w-1.5 rounded-full" />
            <Text className="font-mono text-xs text-muted dark:text-muted">
              {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} for "
              {searchQuery}"
            </Text>
          </View>
        )}

        
        {!searchQuery.trim() && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mt-3"
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 4 }}>
            {filterOptions.map((f) => (
              <FilterPill
                key={f.key}
                label={f.label}
                count={f.count}
                active={filter === f.key}
                onPress={() => setFilter(f.key)}
              />
            ))}
          </ScrollView>
        )}
      </SafeAreaView>

      
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onToggle={() => handleToggle(item.id, item.completed)}
            onDelete={() => handleDelete(item.id)}
          />
        )}
        ListEmptyComponent={
          <View className="items-center pt-20">
            <Text className="mb-3 text-5xl">
              {searchQuery ? '🔍' : filter === 'completed' ? '🎉' : filter === 'high' ? '🔥' : '✨'}
            </Text>
            <Text className="text-ink dark:text-ink mb-2 text-lg font-bold">
              {searchQuery
                ? 'No results found'
                : filter === 'completed'
                  ? 'No completed tasks'
                  : filter === 'high'
                    ? 'No urgent tasks'
                    : 'All clear!'}
            </Text>
            <Text className="text-center text-sm text-muted dark:text-muted">
              {searchQuery ? `No tasks match "${searchQuery}"` : 'Tap + to add your first task'}
            </Text>
          </View>
        }
      />

      <AddTaskModal visible={showAddModal} onClose={() => setShowAddModal(false)} />
    </View>
  );
}
