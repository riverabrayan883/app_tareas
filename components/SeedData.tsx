// components/SeedData.tsx
import { useEffect, useRef } from 'react';
import { useStore } from '@livestore/react';
import { events, queries } from '@/livestore';

export function SeedData() {
  const { store } = useStore();
  const seeded = useRef(false);

  useEffect(() => {
    if (seeded.current) return;
    seeded.current = true;

    const cats = store.query(queries.allCategories);
    if (cats.length > 0) return;

    
    const now = Date.now();

    const seedCats = [
      { id: 'cat-work', name: 'Work', color: '#7c6af7', icon: '💼' },
      { id: 'cat-personal', name: 'Personal', color: '#34d399', icon: '🏠' },
      { id: 'cat-health', name: 'Health', color: '#f87171', icon: '❤️' },
      { id: 'cat-learn', name: 'Learning', color: '#fbbf24', icon: '📚' },
    ];
    for (const cat of seedCats) {
      store.commit(events.categoryCreated({ ...cat, createdAt: now }));
    }

    store.commit(
      events.taskCreated({
        id: `task-${now}-1`,
        title: 'Review LiveStore docs',
        description: 'Read through the official documentation and examples',
        priority: 'high',
        category: 'cat-learn',
        createdAt: now,
      })
    );
    store.commit(
      events.taskCreated({
        id: `task-${now}-2`,
        title: 'Morning workout',
        description: '30 min cardio + stretching',
        priority: 'medium',
        category: 'cat-health',
        createdAt: now + 1,
      })
    );
    store.commit(
      events.taskCreated({
        id: `task-${now}-3`,
        title: 'Team standup',
        description: 'Daily sync at 10am',
        priority: 'high',
        category: 'cat-work',
        createdAt: now + 2,
      })
    );
  }, [store]);

  return null;
}
