import { Capacitor } from '@capacitor/core';
import { Geolocation, Position, WatchPositionCallback } from '@capacitor/geolocation';
import { GeolocationService } from './geolocation.service';
import type { LocationState } from '../models/location.model';

vi.mock('@capacitor/geolocation', () => ({
  Geolocation: {
    checkPermissions: vi.fn(), requestPermissions: vi.fn(), getCurrentPosition: vi.fn(),
    watchPosition: vi.fn(), clearWatch: vi.fn(),
  },
}));

const fix = (latitude = 1): Position => ({
  coords: { latitude, longitude: -2, accuracy: 12.5 },
  timestamp: 1760000000000,
} as Position);

describe('GeolocationService', () => {
  let service: GeolocationService;
  let state: LocationState;
  let notify: WatchPositionCallback;
  const granted = { location: 'granted', coarseLocation: 'granted' } as const;
  const prompt = { location: 'prompt', coarseLocation: 'prompt' } as const;

  beforeEach(() => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    vi.mocked(Geolocation.checkPermissions).mockResolvedValue(granted);
    vi.mocked(Geolocation.getCurrentPosition).mockResolvedValue(fix());
    vi.mocked(Geolocation.watchPosition).mockImplementation(async (_, callback) => {
      notify = callback;
      return 'watch';
    });
    vi.mocked(Geolocation.clearWatch).mockResolvedValue(undefined);
    service = new GeolocationService();
    service.state$.subscribe(value => state = value);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetAllMocks();
  });

  it('checks without prompting and requests only on an explicit action', async () => {
    vi.mocked(Geolocation.checkPermissions).mockResolvedValue(prompt);
    vi.mocked(Geolocation.requestPermissions).mockResolvedValue(granted);
    await service.refresh();
    expect(state.permission).toBe('pending');
    expect(state.position).toBeNull();
    expect(Geolocation.requestPermissions).not.toHaveBeenCalled();
    await service.locate();
    expect(Geolocation.requestPermissions).toHaveBeenCalledOnce();
    expect(state.position).toEqual({ latitude: 1, longitude: -2, accuracy: 12.5, timestamp: fix().timestamp });
    expect(state).toMatchObject({ permission: 'granted', availability: 'available', loading: false });
  });

  it('does not prompt again after rejection, including rationale, and recognizes a settings grant', async () => {
    vi.mocked(Geolocation.checkPermissions).mockResolvedValue(prompt);
    vi.mocked(Geolocation.requestPermissions).mockResolvedValue({ location: 'denied', coarseLocation: 'denied' });
    await service.locate();
    await service.start();
    expect(state.permission).toBe('denied');
    expect(Geolocation.requestPermissions).toHaveBeenCalledOnce();
    expect(Geolocation.watchPosition).not.toHaveBeenCalled();
    expect(Geolocation.getCurrentPosition).not.toHaveBeenCalled();
    vi.mocked(Geolocation.checkPermissions).mockResolvedValue(granted);
    await service.refresh();
    expect(state.permission).toBe('granted');
    expect(state.tracking).toBe('idle');
  });

  it('uses approximate location without requesting an upgrade', async () => {
    vi.mocked(Geolocation.checkPermissions).mockResolvedValue({ location: 'denied', coarseLocation: 'granted' });
    await service.locate();
    expect(state.permission).toBe('approximate');
    expect(Geolocation.requestPermissions).not.toHaveBeenCalled();
    expect(Geolocation.getCurrentPosition).toHaveBeenCalledWith(expect.objectContaining({ enableHighAccuracy: false }));
  });

  it.each([
    ['OS-PLUG-GLOC-0007', 'disabled'], ['OS-PLUG-GLOC-0003', 'denied'],
    ['OS-PLUG-GLOC-0002', 'unavailable'], ['OS-PLUG-GLOC-0010', 'timeout'],
    ['OS-PLUG-GLOC-0014', 'play-services'], ['OS-PLUG-GLOC-0018', 'configuration'],
    ['UNIMPLEMENTED', 'unsupported'], [1, 'denied'], [2, 'unavailable'], [3, 'timeout'], ['other', 'unknown'],
  ])('normalizes %s and keeps the previous reading through recovery', async (code, kind) => {
    await service.locate();
    const previous = state.position;
    vi.mocked(Geolocation.checkPermissions).mockRejectedValueOnce({ code });
    await service.locate();
    expect(state.error?.kind).toBe(kind);
    expect(state.position).toEqual(previous);
    expect(state.previous).toBe(true);
    vi.mocked(Geolocation.getCurrentPosition).mockResolvedValue(fix(0));
    await service.locate();
    expect(state.position?.latitude).toBe(0);
    expect(state.previous).toBe(false);
    expect(state.error).toBeNull();
  });

  it('rejects missing coordinates without inventing values', async () => {
    vi.mocked(Geolocation.getCurrentPosition).mockResolvedValue({ coords: {} } as Position);
    await service.locate();
    expect(state.position).toBeNull();
    expect(state.error?.kind).toBe('unavailable');
  });

  it('keeps missing accuracy unavailable and accepts genuine zero coordinates', async () => {
    vi.mocked(Geolocation.getCurrentPosition).mockResolvedValue({
      timestamp: fix().timestamp, coords: { latitude: 0, longitude: 0 },
    } as Position);
    await service.locate();
    expect(state.position).toMatchObject({ latitude: 0, longitude: 0, accuracy: null });
  });

  it('allows one watch and ignores events from a previous session', async () => {
    await Promise.all([service.start(), service.start()]);
    expect(Geolocation.watchPosition).toHaveBeenCalledOnce();
    const stale = notify;
    notify(fix());
    expect(state.position?.latitude).toBe(1);
    notify(fix(5));
    expect(state.position?.latitude).toBe(5);
    await service.stop();
    expect(Geolocation.clearWatch).toHaveBeenCalledWith({ id: 'watch' });
    await service.start();
    stale(fix(9));
    expect(state.position?.latitude).toBe(5);
    expect(state.tracking).toBe('active');
    await service.stop();
  });

  it('clears an ID arriving after stop and blocks duplicate registration until cleanup', async () => {
    let release!: (id: string) => void;
    vi.mocked(Geolocation.watchPosition).mockImplementationOnce((_, cb) => {
      notify = cb;
      return new Promise(resolve => release = resolve);
    });
    const starting = service.start();
    await vi.waitFor(() => expect(release).toBeDefined());
    const stopping = service.stop();
    notify(fix());
    await service.start();
    expect(Geolocation.watchPosition).toHaveBeenCalledOnce();
    release('late');
    await Promise.all([starting, stopping]);
    expect(Geolocation.clearWatch).toHaveBeenCalledWith({ id: 'late' });
    expect(Geolocation.clearWatch).toHaveBeenCalledOnce();
    expect(state.tracking).toBe('idle');
    expect(state.position).toBeNull();
  });

  it('handles a callback error before the identifier resolves', async () => {
    vi.mocked(Geolocation.watchPosition).mockImplementationOnce(async (_, cb) => {
      cb(null, { code: 3 });
      return 'failed';
    });
    await service.start();
    expect(state.error?.kind).toBe('timeout');
    expect(Geolocation.clearWatch).toHaveBeenCalledWith({ id: 'failed' });
    expect(state.tracking).toBe('idle');
  });

  it('rechecks availability after a quick resume while a watch is being released', async () => {
    await service.start();
    let release!: () => void;
    vi.mocked(Geolocation.clearWatch).mockImplementationOnce(() => new Promise(done => release = done));
    const stopping = service.stop();
    vi.mocked(Geolocation.checkPermissions).mockRejectedValueOnce({ code: 'OS-PLUG-GLOC-0007' });
    await service.refresh();
    release();
    await stopping;
    expect(state.availability).toBe('disabled');
    expect(state.tracking).toBe('idle');
    expect(Geolocation.watchPosition).toHaveBeenCalledOnce();
  });

  it('retains the identifier when cleanup fails and retries without starting another watch', async () => {
    await service.start();
    vi.mocked(Geolocation.clearWatch).mockRejectedValueOnce(new Error());
    await service.stop();
    expect(state.tracking).toBe('cleanup');
    await service.start();
    expect(Geolocation.watchPosition).toHaveBeenCalledOnce();
    await service.stop();
    expect(Geolocation.clearWatch).toHaveBeenCalledTimes(2);
    expect(state.tracking).toBe('idle');
  });

  it('invalidates an in-flight one-shot result on leave', async () => {
    let resolve!: (value: Position) => void;
    vi.mocked(Geolocation.getCurrentPosition).mockImplementationOnce(() => new Promise(done => resolve = done));
    const pending = service.locate();
    await vi.waitFor(() => expect(resolve).toBeDefined());
    await service.stop();
    resolve(fix());
    await pending;
    expect(state.position).toBeNull();
    expect(state.loading).toBe(false);
  });
});
