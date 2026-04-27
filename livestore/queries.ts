import { queryDb, Schema, sql } from '@livestore/livestore';
import { tables } from './schema';


type Task = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: string;
  category: string;
  createdAt: number;
  updatedAt: number;
};


export const queries = {
  allTasks: queryDb(tables.tasks.select().orderBy('createdAt', 'desc'), { label: 'allTasks' }),

  pendingTasks: queryDb(
    tables.tasks.select().where({ completed: false }).orderBy('createdAt', 'desc'),
    { label: 'pendingTasks' }
  ),

  completedTasks: queryDb(
    tables.tasks.select().where({ completed: true }).orderBy('updatedAt', 'desc'),
    { label: 'completedTasks' }
  ),

  highPriorityTasks: queryDb(
    tables.tasks
      .select()
      .where({ priority: 'high', completed: false })
      .orderBy('createdAt', 'desc'),
    { label: 'highPriorityTasks' }
  ),

  allCategories: queryDb(tables.categories.select().orderBy('name', 'asc'), {
    label: 'allCategories',
  }),

  taskCount: queryDb(
    {
      query: sql`
        SELECT
          COUNT(*) as total,
          COALESCE(SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END), 0) as done
        FROM tasks
      `,
      schema: Schema.Array(Schema.Struct({ total: Schema.Number, done: Schema.Number })),
    },
    { label: 'taskCount' }
  ),
};


const PRIORITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };

export function filterBySearch(tasks: readonly Task[], term: string): Task[] {
  if (!term.trim()) return [...tasks];
  const lower = term.toLowerCase();
  return [...tasks]
    .filter(
      (t) => t.title.toLowerCase().includes(lower) || t.description.toLowerCase().includes(lower)
    )
    .sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 2) - (PRIORITY_ORDER[b.priority] ?? 2));
}
