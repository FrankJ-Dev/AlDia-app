export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskCategory = 'Universidad' | 'Trabajo' | 'Personal' | 'Proyectos' | 'Otros';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueAt: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TaskDraft = Pick<Task, 'title' | 'description' | 'category' | 'priority' | 'dueAt'>;

export function isTaskList(value: unknown): value is Task[] {
  if (!Array.isArray(value)) return false;
  const ids = new Set<string>();
  const date = (input: unknown) => {
    if (typeof input !== 'string' || !/^\d{4}-\d\d-\d\d(?:T|$)/.test(input) ||
        !Number.isFinite(Date.parse(input))) return false;
    // Date.parse normalizes impossible calendar dates such as February 30.
    const day = input.slice(0, 10);
    const midnight = Date.parse(`${day}T00:00:00Z`);
    return Number.isFinite(midnight) && new Date(midnight).toISOString().startsWith(day);
  };
  return value.every(task => {
    if (!task || typeof task.id !== 'string' || !task.id.trim() || ids.has(task.id)) return false;
    ids.add(task.id);
    return typeof task.title === 'string' && !!task.title.trim() && typeof task.description === 'string'
      && ['Universidad', 'Trabajo', 'Personal', 'Proyectos', 'Otros'].includes(task.category)
      && ['low', 'medium', 'high'].includes(task.priority) && typeof task.completed === 'boolean'
      && (task.dueAt === null || date(task.dueAt)) && date(task.createdAt) && date(task.updatedAt);
  });
}
