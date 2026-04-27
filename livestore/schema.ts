// livestore/schema.ts
import { Events, makeSchema, Schema, State } from '@livestore/livestore';


export const tables = {
  tasks: State.SQLite.table({
    name: 'tasks',
    columns: {
      id: State.SQLite.text({ primaryKey: true }),
      title: State.SQLite.text({ default: '' }),
      description: State.SQLite.text({ default: '' }),
      completed: State.SQLite.boolean({ default: false }),
      priority: State.SQLite.text({ default: 'medium' }),
      category: State.SQLite.text({ default: 'general' }),
      createdAt: State.SQLite.integer({ default: 0 }),
      updatedAt: State.SQLite.integer({ default: 0 }),
    },
  }),

  categories: State.SQLite.table({
    name: 'categories',
    columns: {
      id: State.SQLite.text({ primaryKey: true }),
      name: State.SQLite.text({ default: '' }),
      color: State.SQLite.text({ default: '#7c6af7' }),
      icon: State.SQLite.text({ default: '📁' }),
      createdAt: State.SQLite.integer({ default: 0 }),
    },
  }),
};


export const events = {
  taskCreated: Events.synced({
    name: 'v1.TaskCreated',
    schema: Schema.Struct({
      id: Schema.String,
      title: Schema.String,
      description: Schema.String,
      priority: Schema.Literal('low', 'medium', 'high'),
      category: Schema.String,
      createdAt: Schema.Number, 
    }),
  }),

  taskCompleted: Events.synced({
    name: 'v1.TaskCompleted',
    schema: Schema.Struct({ id: Schema.String, updatedAt: Schema.Number }),
  }),

  taskUncompleted: Events.synced({
    name: 'v1.TaskUncompleted',
    schema: Schema.Struct({ id: Schema.String, updatedAt: Schema.Number }),
  }),

  taskDeleted: Events.synced({
    name: 'v1.TaskDeleted',
    schema: Schema.Struct({ id: Schema.String }),
  }),

  categoryCreated: Events.synced({
    name: 'v1.CategoryCreated',
    schema: Schema.Struct({
      id: Schema.String,
      name: Schema.String,
      color: Schema.String,
      icon: Schema.String,
      createdAt: Schema.Number, 
    }),
  }),
};

const materializers = State.SQLite.materializers(events, {
  'v1.TaskCreated': ({ id, title, description, priority, category, createdAt }) =>
    tables.tasks.insert({
      id,
      title,
      description,
      priority,
      category,
      completed: false,
      createdAt,
      updatedAt: createdAt,
    }),

  'v1.TaskCompleted': ({ id, updatedAt }) =>
    tables.tasks.update({ completed: true, updatedAt }).where({ id }),

  'v1.TaskUncompleted': ({ id, updatedAt }) =>
    tables.tasks.update({ completed: false, updatedAt }).where({ id }),

  'v1.TaskDeleted': ({ id }) => tables.tasks.delete().where({ id }),

  'v1.CategoryCreated': ({ id, name, color, icon, createdAt }) =>
    tables.categories.insert({ id, name, color, icon, createdAt }),
});


const state = State.SQLite.makeState({ tables, materializers });
export const schema = makeSchema({ events, state });
