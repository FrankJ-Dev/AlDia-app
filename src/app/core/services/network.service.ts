import { Injectable, OnDestroy } from '@angular/core';
import { ConnectionStatus, Network } from '@capacitor/network';
import type { PluginListenerHandle } from '@capacitor/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NetworkService implements OnDestroy {
  private readonly statusSubject = new BehaviorSubject<ConnectionStatus>({
    connected: typeof navigator === 'undefined' ? true : navigator.onLine,
    connectionType: 'unknown',
  });
  readonly status$ = this.statusSubject.asObservable();
  private listener?: PluginListenerHandle;
  private starting = false;
  private destroyed = false;
  private retry?: ReturnType<typeof setTimeout>;
  private delay = 1000;
  private readonly fallback = () => this.statusSubject.next({
    connected: typeof navigator === 'undefined' || navigator.onLine,
    connectionType: 'unknown' as const,
  });

  async start(): Promise<void> {
    if (this.destroyed || this.listener || this.starting) return;
    clearTimeout(this.retry);
    this.starting = true;
    try {
      const status = await Network.getStatus();
      if (this.destroyed) return;
      this.statusSubject.next(status);
      const handle = await Network.addListener('networkStatusChange', value => {
        if (!this.destroyed) this.statusSubject.next(value);
      });
      if (this.destroyed) {
        await handle.remove();
        return;
      }
      this.listener = handle;
      this.removeFallback();
    } catch {
      if (this.destroyed) return;
      this.fallback();
      window.addEventListener('online', this.fallback);
      window.addEventListener('offline', this.fallback);
      this.retry = setTimeout(() => void this.start(), this.delay);
      this.delay = Math.min(this.delay * 2, 60_000);
    } finally {
      this.starting = false;
    }
  }

  private removeFallback(): void {
    window.removeEventListener('online', this.fallback);
    window.removeEventListener('offline', this.fallback);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    clearTimeout(this.retry);
    this.removeFallback();
    void this.listener?.remove();
  }
}
