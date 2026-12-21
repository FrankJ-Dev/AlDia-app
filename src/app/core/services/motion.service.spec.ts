import type { PluginListenerHandle } from '@capacitor/core';
import { Motion, type AccelListener, type AccelListenerEvent } from '@capacitor/motion';
import type { MotionState } from '../models/motion.model';
import { MotionService } from './motion.service';

vi.mock('@capacitor/motion', () => ({ Motion: { addListener: vi.fn() } }));

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => resolve = done);
  return { promise, resolve };
}

function sample(acceleration: unknown, accelerationIncludingGravity: unknown = null): AccelListenerEvent {
  return { acceleration, accelerationIncludingGravity } as AccelListenerEvent;
}

describe('MotionService', () => {
  let service: MotionService;
  let state: MotionState;
  let notify: AccelListener;
  const add = vi.mocked(Motion.addListener as
    (name: 'accel', callback: AccelListener) => Promise<PluginListenerHandle>);
  const remove = vi.fn<PluginListenerHandle['remove']>();

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    vi.stubGlobal('DeviceMotionEvent', undefined);
    notify = () => undefined;
    remove.mockReset().mockResolvedValue(undefined);
    add.mockReset().mockImplementation(async (_, callback) => {
      notify = callback;
      return { remove };
    });
    service = new MotionService();
    service.state$.subscribe(value => state = value);
  });

  afterEach(async () => {
    await service.stop();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('listens only on explicit start and reports each acceleration source and magnitude separately', async () => {
    expect(state).toEqual({ status: 'idle', reading: null, error: null });
    expect(add).not.toHaveBeenCalled();
    await service.start();
    expect(add).toHaveBeenCalledExactlyOnceWith('accel', expect.any(Function));
    expect(state).toEqual({ status: 'waiting', reading: null, error: null });
    notify(sample({ x: 0, y: 3, z: -4 }, { x: 1, y: 2, z: 2 }));
    expect(state).toEqual({
      status: 'reading', error: null,
      reading: {
        acceleration: { x: 0, y: 3, z: -4, magnitude: 5 },
        accelerationIncludingGravity: { x: 1, y: 2, z: 2, magnitude: 3 },
      },
    });
  });

  it('preserves partial and missing axes as null, including invalid numbers', async () => {
    await service.start();
    notify(sample({ y: NaN, z: -1 }, { x: 0, y: null, z: Infinity }));
    expect(state.reading).toEqual({
      acceleration: { x: null, y: null, z: -1, magnitude: null },
      accelerationIncludingGravity: { x: 0, y: null, z: null, magnitude: null },
    });
    vi.advanceTimersByTime(100);
    notify(sample(null, { x: 0, y: 0, z: 0 }));
    expect(state.reading).toEqual({
      acceleration: { x: null, y: null, z: null, magnitude: null },
      accelerationIncludingGravity: { x: 0, y: 0, z: 0, magnitude: 0 },
    });
  });

  it('publishes at most one reading per 100 ms', async () => {
    await service.start();
    notify(sample({ x: 1 }));
    vi.advanceTimersByTime(99);
    notify(sample({ x: 2 }));
    expect(state.reading?.acceleration.x).toBe(1);
    vi.advanceTimersByTime(1);
    notify(sample({ x: 3 }));
    expect(state.reading?.acceleration.x).toBe(3);
  });

  it('reports unavailable and releases the listener when no axes arrive, even with empty events', async () => {
    await service.start();
    notify(sample(null));
    await vi.advanceTimersByTimeAsync(3_999);
    expect(state).toEqual({ status: 'waiting', reading: null, error: null });
    await vi.advanceTimersByTimeAsync(1);
    expect(remove).toHaveBeenCalledOnce();
    expect(state).toEqual({ status: 'idle', reading: null, error: 'unavailable' });
  });

  it('clears stale readings and stops if valid events stop arriving', async () => {
    await service.start();
    vi.advanceTimersByTime(1_000);
    notify(sample({ x: 1 }));
    await vi.advanceTimersByTimeAsync(3_999);
    expect(state.reading?.acceleration.x).toBe(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(remove).toHaveBeenCalledOnce();
    expect(state).toEqual({ status: 'idle', reading: null, error: 'unavailable' });
  });

  it('reports unavailable if registration rejects', async () => {
    add.mockRejectedValueOnce(new Error('registration failed'));
    await service.start();
    expect(state).toEqual({ status: 'idle', reading: null, error: 'unavailable' });
    expect(remove).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('requests permission synchronously on start when needed, and honors a denial', async () => {
    const requestPermission = vi.fn().mockResolvedValue('denied');
    vi.stubGlobal('DeviceMotionEvent', { requestPermission });
    expect(requestPermission).not.toHaveBeenCalled();
    const starting = service.start();
    expect(requestPermission).toHaveBeenCalledOnce();
    await starting;
    expect(add).not.toHaveBeenCalled();
    expect(state).toEqual({ status: 'idle', reading: null, error: 'denied' });
  });

  it('does not register if permission resolves after stop', async () => {
    const permission = deferred<string>();
    vi.stubGlobal('DeviceMotionEvent', { requestPermission: () => permission.promise });
    const starting = service.start();
    await service.stop();
    permission.resolve('granted');
    await starting;
    expect(add).not.toHaveBeenCalled();
    expect(state).toEqual({ status: 'idle', reading: null, error: null });
  });

  it('disposes a late handle and does not queue starts or accept stale callbacks', async () => {
    const pending = deferred<PluginListenerHandle>();
    add.mockImplementationOnce((_, callback) => {
      notify = callback;
      return pending.promise;
    });
    const starting = service.start();
    const stale = notify;
    await service.start();
    await service.stop();
    await service.start();
    stale(sample({ x: 9 }));
    const whileStopping = state;
    pending.resolve({ remove });
    await starting;

    expect(whileStopping).toEqual({ status: 'stopping', reading: null, error: null });
    expect(add).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
    expect(state).toEqual({ status: 'idle', reading: null, error: null });

    await service.start();
    stale(sample({ x: 8 }));
    expect(state.reading).toBeNull();
    notify(sample({ x: 2 }));
    expect(state.reading?.acceleration.x).toBe(2);
    await Promise.all([service.stop(), service.stop()]);
    expect(remove).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
    expect(state).toEqual({ status: 'idle', reading: null, error: null });
  });

  it('times out during registration and removes a handle if it eventually arrives', async () => {
    const pending = deferred<PluginListenerHandle>();
    add.mockReturnValueOnce(pending.promise);
    const starting = service.start();
    await vi.advanceTimersByTimeAsync(4_000);
    const waitingOnCleanup = state;
    pending.resolve({ remove });
    await starting;
    expect(waitingOnCleanup).toEqual({ status: 'stopping', reading: null, error: 'unavailable' });
    expect(remove).toHaveBeenCalledOnce();
    expect(state).toEqual({ status: 'idle', reading: null, error: 'unavailable' });
  });

  it('retains a failed cleanup for retry without starting a duplicate listener', async () => {
    remove.mockRejectedValueOnce(new Error('remove failed'));
    await service.start();
    await service.stop();
    expect(state).toEqual({ status: 'cleanup', reading: null, error: null });
    await service.start();
    expect(add).toHaveBeenCalledOnce();
    await service.stop();
    expect(remove).toHaveBeenCalledTimes(2);
    expect(state).toEqual({ status: 'idle', reading: null, error: null });
  });
});
