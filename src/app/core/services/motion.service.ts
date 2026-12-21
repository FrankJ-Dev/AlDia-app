import { Injectable, OnDestroy } from '@angular/core';
import type { PluginListenerHandle } from '@capacitor/core';
import { Motion, type AccelListenerEvent, type Acceleration } from '@capacitor/motion';
import { BehaviorSubject } from 'rxjs';
import type { MotionState, MotionVector } from '../models/motion.model';

const SAMPLE_TIMEOUT_MS = 4_000;
const DISPLAY_INTERVAL_MS = 100;

interface MotionSession {
  cancelled: boolean;
  removing: boolean;
  lastUpdate: number;
  handle?: PluginListenerHandle;
  timeout?: ReturnType<typeof setTimeout>;
}

function finite(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function vector(input?: Partial<Acceleration> | null): MotionVector {
  const x = finite(input?.x);
  const y = finite(input?.y);
  const z = finite(input?.z);
  const magnitude = x === null || y === null || z === null ? null : finite(Math.hypot(x, y, z));
  return { x, y, z, magnitude };
}

function hasAxis({ x, y, z }: MotionVector): boolean {
  return x !== null || y !== null || z !== null;
}

@Injectable({ providedIn: 'root' })
export class MotionService implements OnDestroy {
  private readonly state = new BehaviorSubject<MotionState>({ status: 'idle', reading: null, error: null });
  readonly state$ = this.state.asObservable();
  private session?: MotionSession;

  async start(): Promise<void> {
    if (this.session) return;
    const session: MotionSession = { cancelled: false, removing: false, lastUpdate: -Infinity };
    this.session = session;
    this.state.next({ status: 'waiting', reading: null, error: null });

    const motionEvent = globalThis.DeviceMotionEvent as
      (typeof DeviceMotionEvent & { requestPermission?: () => Promise<string> }) | undefined;
    if (!session.cancelled && typeof motionEvent?.requestPermission === 'function') {
      // Invoke before yielding so the browser still sees the initiating gesture.
      let permission = 'denied';
      try {
        permission = await motionEvent.requestPermission();
      } catch {
        // Browsers can reject the request rather than returning a denial.
      }
      if (!session.cancelled && permission !== 'granted') {
        this.finish(session, 'denied');
        return;
      }
    }
    if (session.cancelled) {
      this.finish(session);
      return;
    }

    this.watchForSilence(session);
    try {
      session.handle = await Motion.addListener('accel', event => this.sample(session, event));
    } catch {
      this.finish(session, session.cancelled ? this.state.value.error : 'unavailable');
      return;
    }
    if (session.cancelled) await this.release(session);
  }

  async stop(): Promise<void> {
    if (this.session) await this.cancel(this.session, this.state.value.error);
  }

  ngOnDestroy(): void {
    void this.stop();
  }

  private sample(session: MotionSession, event: AccelListenerEvent): void {
    if (session.cancelled) return;
    const now = performance.now();
    if (now - session.lastUpdate < DISPLAY_INTERVAL_MS) return;

    const acceleration = vector(event?.acceleration);
    const accelerationIncludingGravity = vector(event?.accelerationIncludingGravity);
    const valid = hasAxis(acceleration) || hasAxis(accelerationIncludingGravity);
    if (!valid && !this.state.value.reading) return;

    session.lastUpdate = now;
    if (valid) this.watchForSilence(session);
    this.state.next({
      status: valid ? 'reading' : 'waiting',
      reading: valid ? { acceleration, accelerationIncludingGravity } : null,
      error: null,
    });
  }

  private watchForSilence(session: MotionSession): void {
    clearTimeout(session.timeout);
    session.timeout = setTimeout(() => void this.cancel(session, 'unavailable'), SAMPLE_TIMEOUT_MS);
  }

  private async cancel(session: MotionSession, error: MotionState['error']): Promise<void> {
    if (!session.cancelled) {
      session.cancelled = true;
      clearTimeout(session.timeout);
      this.state.next({ status: 'stopping', reading: null, error });
    }
    // Keep the slot reserved through registration and removal, even after stop.
    await this.release(session);
  }

  private async release(session: MotionSession): Promise<void> {
    if (!session.handle || session.removing) return;
    session.removing = true;
    if (this.state.value.status === 'cleanup') this.state.next({ ...this.state.value, status: 'stopping' });
    try {
      await session.handle.remove();
    } catch {
      session.removing = false;
      this.state.next({ ...this.state.value, status: 'cleanup' });
      return;
    }
    this.finish(session);
  }

  private finish(session: MotionSession, error = this.state.value.error): void {
    clearTimeout(session.timeout);
    this.session = undefined;
    this.state.next({ status: 'idle', reading: null, error });
  }
}
