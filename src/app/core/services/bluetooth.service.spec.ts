import { BleClient } from '@capacitor-community/bluetooth-le';
import { Capacitor } from '@capacitor/core';
import { BluetoothService } from './bluetooth.service';

vi.mock('@capacitor-community/bluetooth-le', () => ({
  BleClient: {
    initialize: vi.fn(), startEnabledNotifications: vi.fn(), stopEnabledNotifications: vi.fn(),
    isEnabled: vi.fn(), connect: vi.fn(), disconnect: vi.fn(), requestLEScan: vi.fn(), stopLEScan: vi.fn(),
  },
}));

describe('BluetoothService with simulated native callbacks', () => {
  const device = { id: 'A', name: 'A', rssi: null, services: [] };
  let service: BluetoothService;
  let current: string | null;
  let scanning: boolean;
  let state: string;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    vi.mocked(BleClient.isEnabled).mockResolvedValue(true);
    service = new BluetoothService();
    service.connectedId$.subscribe(value => current = value);
    service.scanning$.subscribe(value => scanning = value);
    service.state$.subscribe(value => state = value);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetAllMocks();
    vi.useRealTimers();
  });

  it('keeps the browser unsupported', async () => {
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(false);
    expect(await service.initialize()).toBe('unsupported');
    expect(BleClient.initialize).not.toHaveBeenCalled();
  });

  it('releases partially registered notifications after startup failure', async () => {
    vi.mocked(BleClient.startEnabledNotifications).mockRejectedValueOnce(new Error('permission'));
    await expect(service.initialize()).rejects.toThrow();
    const stale = vi.mocked(BleClient.startEnabledNotifications).mock.calls[0][0];
    await service.leave();
    expect(BleClient.stopEnabledNotifications).toHaveBeenCalled();
    stale(true);
    expect(state).not.toBe('ready');
    await service.initialize();
    expect(state).toBe('ready');
    expect(BleClient.startEnabledNotifications).toHaveBeenCalledTimes(2);
  });

  it('retries a failed listener and rechecks adapter status without duplicate listeners', async () => {
    vi.mocked(BleClient.startEnabledNotifications).mockRejectedValueOnce(new Error());
    await expect(service.initialize()).rejects.toThrow();
    expect(state).toBe('error');
    await service.initialize();
    vi.mocked(BleClient.isEnabled).mockResolvedValue(false);
    expect(await service.initialize()).toBe('disabled');
    expect(BleClient.startEnabledNotifications).toHaveBeenCalledTimes(2);
  });

  it('stops the previous connection before connecting and ignores stale callbacks', async () => {
    await Promise.all([service.connect(device), service.connect({ ...device, id: 'B' })]);
    expect(BleClient.disconnect).toHaveBeenCalledWith('A');
    expect(vi.mocked(BleClient.disconnect).mock.invocationCallOrder[0])
      .toBeLessThan(vi.mocked(BleClient.connect).mock.invocationCallOrder[1]);
    const callbacks = vi.mocked(BleClient.connect).mock.calls;
    callbacks[0][1]?.('A');
    expect(current).toBe('B');
    callbacks[1][1]?.('B');
    expect(current).toBeNull();
  });

  it('does not switch when disconnection fails', async () => {
    await service.connect(device);
    vi.mocked(BleClient.disconnect).mockRejectedValueOnce(new Error());
    await expect(service.connect({ ...device, id: 'B' })).rejects.toThrow();
    expect(current).toBe('A');
    expect(BleClient.connect).toHaveBeenCalledOnce();
    await service.disconnect();
    expect(current).toBeNull();
  });

  it('limits simultaneous scans and stops automatically', async () => {
    await Promise.all([service.scan(), service.scan()]);
    expect(BleClient.requestLEScan).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(15000);
    expect(scanning).toBe(false);
    expect(BleClient.stopLEScan).toHaveBeenCalledOnce();
  });

  it('clears the active scan and connection on adapter shutdown', async () => {
    await service.connect(device);
    await service.scan();
    vi.mocked(BleClient.startEnabledNotifications).mock.calls[0][0](false);
    await vi.advanceTimersByTimeAsync(0);
    expect(state).toBe('disabled');
    expect(current).toBeNull();
    expect(scanning).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('releases a pending scan on leave and registers a fresh adapter listener on return', async () => {
    const started = service.scan(500);
    const leaving = service.leave();
    await Promise.all([started, leaving]);
    expect(scanning).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
    expect(BleClient.stopLEScan).toHaveBeenCalledOnce();
    expect(BleClient.stopEnabledNotifications).toHaveBeenCalledOnce();
    await service.initialize();
    vi.mocked(BleClient.startEnabledNotifications).mock.calls[0][0](false);
    expect(state).toBe('ready');
    expect(BleClient.startEnabledNotifications).toHaveBeenCalledTimes(2);
  });
});
