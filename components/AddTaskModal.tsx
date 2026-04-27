// components/AddTaskModal.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
  Animated,
  Dimensions,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useStore } from '@livestore/react';
import { queries, events } from '@/livestore';

const { height: SCREEN_H } = Dimensions.get('window');
const SHEET_HEIGHT = SCREEN_H * 0.82;

type Props = { visible: boolean; onClose: () => void };
type Priority = 'low' | 'medium' | 'high';

const PRIORITIES: {
  key: Priority;
  label: string;
  emoji: string;
  color: string;
  gradientActive: readonly [string, string];
  gradientInactive: readonly [string, string];
}[] = [
  {
    key: 'low',
    label: 'Low',
    emoji: '🟢',
    color: '#34d399',
    gradientActive: ['#022c22', '#064e3b'],
    gradientInactive: ['#0f0f13', '#1a1a24'],
  },
  {
    key: 'medium',
    label: 'Medium',
    emoji: '🟡',
    color: '#fbbf24',
    gradientActive: ['#431407', '#78350f'],
    gradientInactive: ['#0f0f13', '#1a1a24'],
  },
  {
    key: 'high',
    label: 'High',
    emoji: '🔴',
    color: '#f87171',
    gradientActive: ['#450a0a', '#7f1d1d'],
    gradientInactive: ['#0f0f13', '#1a1a24'],
  },
];


function PriorityBtn({
  item,
  isActive,
  onPress,
  isDark,
}: {
  item: (typeof PRIORITIES)[number];
  isActive: boolean;
  onPress: () => void;
  isDark: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: isActive ? 1.06 : 1,
        useNativeDriver: true,
        tension: 200,
        friction: 10,
      }),
      Animated.timing(glow, {
        toValue: isActive ? 1 : 0,
        duration: 180,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isActive]);

  const borderColor = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [isDark ? '#27272a' : '#e4e4e7', item.color],
  });

  return (
    <Animated.View style={[styles.priorityWrap, { transform: [{ scale }] }]}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.priorityTouch}>
        <Animated.View style={[styles.priorityInner, { borderColor }]}>
          <LinearGradient
            colors={
              isActive
                ? item.gradientActive
                : isDark
                  ? ['#18181b', '#18181b']
                  : ['#f4f4f5', '#f4f4f5']
            }
            style={styles.priorityGrad}>
            <Text style={styles.priorityEmoji}>{item.emoji}</Text>
            <Text
              style={[
                styles.priorityLabel,
                { color: isActive ? item.color : isDark ? '#71717a' : '#a1a1aa' },
              ]}>
              {item.label}
            </Text>
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}


function CategoryChip({
  cat,
  isActive,
  onPress,
}: {
  cat: { id: string; icon: string; name: string; color: string };
  isActive: boolean;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: isActive ? 1.08 : 1,
      useNativeDriver: true,
      tension: 250,
      friction: 10,
    }).start();
  }, [isActive]);

  return (
    <Animated.View style={{ transform: [{ scale }], marginRight: 8 }}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.75}
        style={[
          styles.catChip,
          {
            backgroundColor: isActive ? cat.color + '22' : 'transparent',
            borderColor: isActive ? cat.color : '#27272a',
          },
        ]}>
        <Text style={styles.catIcon}>{cat.icon}</Text>
        <Text style={[styles.catLabel, { color: isActive ? cat.color : '#71717a' }]}>
          {cat.name}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}


export function AddTaskModal({ visible, onClose }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [categoryId, setCategoryId] = useState('cat-work');

  const { store } = useStore();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const categories = store.useQuery(queries.allCategories);

  
  const slideY = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const backdropO = useRef(new Animated.Value(0)).current;
  const submitScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideY, {
          toValue: 0,
          useNativeDriver: true,
          tension: 65,
          friction: 11,
        }),
        Animated.timing(backdropO, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideY, {
          toValue: SHEET_HEIGHT,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.timing(backdropO, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleSubmit = () => {
    if (!title.trim()) return;

    
    Animated.sequence([
      Animated.spring(submitScale, {
        toValue: 0.94,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }),
      Animated.spring(submitScale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }),
    ]).start();

    const now = Date.now();
    store.commit(
      events.taskCreated({
        id: `task-${now}-${Math.random().toString(36).slice(2, 7)}`,
        title: title.trim(),
        description: description.trim(),
        priority,
        category: categoryId,
        createdAt: now,
      })
    );
    setTitle('');
    setDescription('');
    setPriority('medium');
    onClose();
  };

  const canSubmit = title.trim().length > 0;
  const bg = isDark ? '#0f0f13' : '#ffffff';
  const card = isDark ? '#18181b' : '#f8f8fb';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none" 
      statusBarTranslucent
      onRequestClose={onClose}>
      
      <Animated.View
        style={[StyleSheet.absoluteFillObject, styles.backdrop, { opacity: backdropO }]}
        pointerEvents={visible ? 'auto' : 'none'}>
        <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />
      </Animated.View>

      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.kbAvoid}
        pointerEvents="box-none">
        <Animated.View
          style={[
            styles.sheet,
            { backgroundColor: bg, height: SHEET_HEIGHT, transform: [{ translateY: slideY }] },
          ]}>
          
          <View style={styles.handleWrap}>
            <View style={[styles.handle, { backgroundColor: isDark ? '#3f3f46' : '#d4d4d8' }]} />
          </View>

          
          <View style={styles.header}>
            <View>
              <Text style={[styles.headerTitle, { color: isDark ? '#fafafa' : '#09090b' }]}>
                New Task
              </Text>
              <Text style={[styles.headerSub, { color: isDark ? '#71717a' : '#a1a1aa' }]}>
                What needs to be done?
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: isDark ? '#27272a' : '#f4f4f5' }]}>
              <Ionicons name="close" size={18} color={isDark ? '#a1a1aa' : '#71717a'} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled">
            
            <Text style={[styles.fieldLabel, { color: isDark ? '#71717a' : '#a1a1aa' }]}>
              TITLE
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: card,
                  color: isDark ? '#fafafa' : '#09090b',
                  borderColor: isDark ? '#27272a' : '#e4e4e7',
                },
              ]}
              placeholder="e.g. Review pull request..."
              placeholderTextColor={isDark ? '#52525b' : '#a1a1aa'}
              value={title}
              onChangeText={setTitle}
              autoFocus
              selectionColor="#7c6af7"
              returnKeyType="next"
            />

            
            <Text style={[styles.fieldLabel, { color: isDark ? '#71717a' : '#a1a1aa' }]}>
              NOTES
            </Text>
            <TextInput
              style={[
                styles.input,
                styles.inputMulti,
                {
                  backgroundColor: card,
                  color: isDark ? '#fafafa' : '#09090b',
                  borderColor: isDark ? '#27272a' : '#e4e4e7',
                },
              ]}
              placeholder="Optional details..."
              placeholderTextColor={isDark ? '#52525b' : '#a1a1aa'}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              selectionColor="#7c6af7"
            />

            <Text style={[styles.fieldLabel, { color: isDark ? '#71717a' : '#a1a1aa' }]}>
              PRIORITY
            </Text>
            <View style={styles.priorityRow}>
              {PRIORITIES.map((p) => (
                <PriorityBtn
                  key={p.key}
                  item={p}
                  isActive={priority === p.key}
                  onPress={() => setPriority(p.key)}
                  isDark={isDark}
                />
              ))}
            </View>

            
            {categories.length > 0 && (
              <>
                <Text style={[styles.fieldLabel, { color: isDark ? '#71717a' : '#a1a1aa' }]}>
                  CATEGORY
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.catScroll}
                  contentContainerStyle={{ paddingRight: 4 }}>
                  {categories.map((cat) => (
                    <CategoryChip
                      key={cat.id}
                      cat={cat as any}
                      isActive={categoryId === cat.id}
                      onPress={() => setCategoryId(cat.id)}
                    />
                  ))}
                </ScrollView>
              </>
            )}

            
            <Animated.View style={[styles.submitWrap, { transform: [{ scale: submitScale }] }]}>
              <TouchableOpacity onPress={handleSubmit} disabled={!canSubmit} activeOpacity={0.85}>
                {canSubmit ? (
                  <LinearGradient
                    colors={['#7c6af7', '#5a4fd4']}
                    start={[0, 0]}
                    end={[1, 0]}
                    style={styles.submitBtn}>
                    <Ionicons name="checkmark-circle" size={20} color="white" />
                    <Text style={styles.submitText}>Add Task</Text>
                  </LinearGradient>
                ) : (
                  <View
                    style={[
                      styles.submitBtn,
                      styles.submitDisabled,
                      {
                        backgroundColor: isDark ? '#18181b' : '#f4f4f5',
                        borderColor: isDark ? '#27272a' : '#e4e4e7',
                      },
                    ]}>
                    <Text style={[styles.submitText, { color: isDark ? '#52525b' : '#a1a1aa' }]}>
                      Enter a title to continue
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}


const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  kbAvoid: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 24,
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 13,
    marginTop: 3,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: 24,
    paddingBottom: 36,
    gap: 8,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    marginBottom: 4,
  },
  inputMulti: {
    height: 88,
    paddingTop: 13,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 4,
  },
  priorityWrap: {
    flex: 1,
  },
  priorityTouch: {
    flex: 1,
  },
  priorityInner: {
    borderRadius: 16,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  priorityGrad: {
    alignItems: 'center',
    paddingVertical: 14,
    gap: 4,
  },
  priorityEmoji: {
    fontSize: 22,
  },
  priorityLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  catScroll: {
    marginBottom: 4,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 6,
  },
  catIcon: {
    fontSize: 15,
  },
  catLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  submitWrap: {
    marginTop: 20,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    paddingVertical: 16,
    gap: 8,
  },
  submitDisabled: {
    borderWidth: 1,
  },
  submitText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
});
