import { Network } from '@capacitor/network';
import { NetworkService } from './network.service';

vi.mock('@capacitor/network', () => ({ Network: { getStatus: vi.fn(), addListener: vi.fn() } }));

describe('NetworkService', () => {
  afterEach(() => {
    vi.resetAllMocks();
    vi.useRealTimers();
  });

  it('retries a failed registration once at a time and publishes new status', async () => {
    vi.useFakeTimers();
    const service = new NetworkService();
    const statuses: boolean[] = [];
    service.status$.subscribe(status => statuses.push(status.connected));
    vi.mocked(Network.getStatus).mockResolvedValue({ connected: true, connectionType: 'wifi' });
    vi.mocked(Network.addListener).mockRejectedValueOnce(new Error()).mockResolvedValue({ remove: vi.fn() });
    await Promise.all([service.start(), service.start()]);
    expect(Network.addListener).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(3000);
    await service.start();
    expect(Network.addListener).toHaveBeenCalledTimes(2);
    vi.mocked(Network.addListener).mock.calls[1][1]({ connected: false, connectionType: 'none' });
    expect(statuses.at(-1)).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
    service.ngOnDestroy();
  });

  it('cancels retry after a failed status lookup when destroyed', async () => {
    vi.useFakeTimers();
    vi.mocked(Network.getStatus).mockRejectedValue(new Error());
    const service = new NetworkService();
    await service.start();
    await vi.advanceTimersByTimeAsync(1000);
    expect(Network.getStatus).toHaveBeenCalledTimes(2);
    service.ngOnDestroy();
    expect(vi.getTimerCount()).toBe(0);
  });
});
