import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { BehaviorSubject } from 'rxjs';
import { isTaskList, Task, TaskDraft } from '../models/task.model';

const TASKS_KEY = 'aldia.tasks.v1';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly state = new BehaviorSubject<'loading' | 'ready' | 'empty' | 'error'>('loading');
  readonly state$ = this.state.asObservable();
  private readonly tasksSubject = new BehaviorSubject<Task[]>([]);
  readonly tasks$ = this.tasksSubject.asObservable();
  private readyPromise: Promise<void> | null = null;
  private store?: Storage;
  private writes = Promise.resolve();

  constructor(private readonly storage: Storage) {}

  async getAll(): Promise<Task[]> {
    await this.ensureReady();
    return [...this.tasksSubject.value];
  }

  async getById(id: string): Promise<Task | undefined> {
    await this.ensureReady();
    return this.tasksSubject.value.find((task) => task.id === id);
  }

  create(draft: TaskDraft): Promise<Task> {
    return this.mutate(tasks => {
      const now = new Date().toISOString();
      const task = { ...draft, id: this.createId(), completed: false, createdAt: now, updatedAt: now };
      return { next: [task, ...tasks], result: task };
    });
  }

  update(id: string, draft: TaskDraft): Promise<Task> {
    return this.mutate(tasks => {
      const existing = tasks.find(task => task.id === id);
      if (!existing) throw new Error('No se encontró la tarea que quieres editar.');
      const updated = { ...existing, ...draft, updatedAt: new Date().toISOString() };
      return { next: tasks.map(task => task.id === id ? updated : task), result: updated };
    });
  }

  toggleCompleted(id: string): Promise<void> {
    return this.mutate(tasks => ({
      next: tasks.map(task => task.id === id
        ? { ...task, completed: !task.completed, updatedAt: new Date().toISOString() }
        : task),
    }));
  }

  remove(id: string): Promise<void> {
    return this.mutate(tasks => ({ next: tasks.filter(task => task.id !== id) }));
  }

  clearAll(): Promise<void> {
    return this.mutate(() => ({ next: [] }));
  }

  private mutate<T = void>(change: (tasks: Task[]) => { next: Task[]; result?: T }): Promise<T> {
    const operation = this.writes.then(async () => {
      await this.ensureReady();
      const { next, result } = change(this.tasksSubject.value);
      if (!this.store || !isTaskList(next)) throw new Error('No se pueden guardar estas tareas.');
      await this.store.set(TASKS_KEY, next);
      this.publish(next);
      return result as T;
    });
    // Propagate the error to this caller only, never to the next queued change.
    this.writes = operation.then(() => undefined, () => undefined);
    return operation;
  }

  private ensureReady(): Promise<void> {
    if (!this.readyPromise) {
      if (this.state.value === 'error') this.state.next('loading');
      this.readyPromise = this.initialize().catch((error: unknown) => {
        this.readyPromise = null;
        this.state.next('error');
        throw error;
      });
    }
    return this.readyPromise;
  }

  private async initialize(): Promise<void> {
    const store = await this.storage.create();
    const stored = await store.get(TASKS_KEY) as unknown;
    const tasks = stored ?? [];
    if (!isTaskList(tasks)) throw new Error('Las tareas guardadas tienen un formato incompatible.');
    this.store = store;
    this.publish(tasks);
  }

  load(): Promise<void> {
    // Pages render initialization failures through state$ and can retry.
    return this.ensureReady().catch(() => undefined);
  }

  private publish(tasks: Task[]): void {
    this.tasksSubject.next(tasks);
    this.state.next(tasks.length ? 'ready' : 'empty');
  }

  private createId(): string {
    return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}
