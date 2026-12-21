import { Storage } from '@ionic/storage-angular';
import { Task, TaskDraft } from '../models/task.model';
import { TaskService } from './task.service';

const draft: TaskDraft = { title: 'A', description: '', category: 'Personal', priority: 'low', dueAt: null };

function setup() {
  const db = {
    get: vi.fn(async (_key: string): Promise<unknown> => null),
    set: vi.fn(async (_key: string, _value: Task[]) => undefined),
  };
  const service = new TaskService({ create: async () => db } as unknown as Storage);
  return { service, db };
}

describe('TaskService', () => {
  it.each(['2026-02-30T00:00:00.000Z', '0'])('protects incompatible stored dates: %s', async dueAt => {
    const valid = await setup().service.create(draft);
    const { service, db } = setup();
    db.get.mockResolvedValue([{ ...valid, dueAt }]);
    await expect(service.create(draft)).rejects.toThrow('Las tareas guardadas tienen un formato incompatible.');
    expect(db.set).not.toHaveBeenCalled();
  });

  it('serializes concurrent creates, edits, toggles, removals and clearing', async () => {
    const { service, db } = setup();
    const [a, b] = await Promise.all([service.create(draft), service.create({ ...draft, title: 'B' })]);
    await Promise.all([service.toggleCompleted(a.id), service.update(a.id, { ...draft, title: 'C' }),
      service.toggleCompleted(b.id)]);
    const tasks = await service.getAll();
    expect(tasks.map(t => [t.title, t.completed])).toEqual([['B', true], ['C', true]]);
    expect(db.set).toHaveBeenLastCalledWith('aldia.tasks.v1', tasks);
    await Promise.all([service.remove(b.id), service.toggleCompleted(a.id)]);
    expect(await service.getAll()).toEqual([expect.objectContaining({ id: a.id, completed: false })]);
    const [, last] = await Promise.all([service.clearAll(), service.create(draft)]);
    expect(await service.getAll()).toEqual([last]);
  });

  it('keeps the last committed state on failure and runs the next queued write', async () => {
    const { service, db } = setup();
    const a = await service.create(draft);
    const snapshots: Task[][] = [];
    service.tasks$.subscribe(value => snapshots.push(value));
    db.set.mockRejectedValueOnce(new Error('full'));
    const failed = service.remove(a.id);
    const next = service.toggleCompleted(a.id);
    await expect(failed).rejects.toThrow();
    await next;
    expect(snapshots).toEqual([[a], [{ ...a, completed: true, updatedAt: expect.any(String) }]]);
    expect(db.set).toHaveBeenLastCalledWith('aldia.tasks.v1', snapshots[1]);
  });

  it('distinguishes read errors from empty data and retries initialization', async () => {
    const { service, db } = setup();
    const states: string[] = [];
    service.state$.subscribe(state => states.push(state));
    db.get.mockRejectedValueOnce(new Error('read'));
    await expect(service.getAll()).rejects.toThrow();
    await service.getAll();
    await service.create(draft);
    expect(states).toEqual(['loading', 'error', 'loading', 'empty', 'ready']);
  });

  it('refuses to overwrite incompatible records, even on clear', async () => {
    const { service, db } = setup();
    const valid = await service.create(draft);
    const restored = setup();
    restored.db.get.mockResolvedValue([valid, { ...valid, dueAt: 'invalid' }]);
    await expect(restored.service.clearAll()).rejects.toThrow();
    restored.db.get.mockResolvedValue([valid, valid]);
    await expect(restored.service.create(draft)).rejects.toThrow();
    expect(restored.db.set).not.toHaveBeenCalled();
    restored.db.get.mockResolvedValue(db.set.mock.calls[0][1]);
    expect(await restored.service.getAll()).toEqual([valid]);
  });
});
