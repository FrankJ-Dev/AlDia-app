import { Injectable, OnDestroy } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Geolocation, PermissionStatus, Position } from '@capacitor/geolocation';
import { BehaviorSubject } from 'rxjs';
import { LocationError, LocationPermission, LocationState } from '../models/location.model';

const messages: Record<LocationError['kind'], string> = {
  denied: 'Acceso denegado. En Ajustes, permite a AlDía usar la ubicación mientras utilizas la app.',
  disabled: 'Activa los servicios de ubicación en los ajustes del dispositivo y vuelve a intentarlo.',
  unavailable: 'No se pudo determinar tu posición. Comprueba la señal y vuelve a intentarlo.',
  timeout: 'Se agotó el tiempo de espera. Prueba de nuevo en un lugar con mejor recepción.',
  'play-services': 'Comprueba que Servicios de Google Play esté habilitado y actualizado.',
  configuration: 'La configuración de ubicación de la aplicación no es válida. Contacta con soporte.',
  unsupported: 'Ubicación no compatible. Usa un dispositivo compatible o un navegador con conexión segura.',
  unknown: 'No se pudo consultar la ubicación. Vuelve a intentarlo.',
  cleanup: 'No se pudo confirmar la detención. Reintenta detener el seguimiento.',
};

function errorKind(error: unknown): LocationError['kind'] {
  const code = (error as { code?: unknown } | null)?.code;
  switch (code) {
    case 1: case 'OS-PLUG-GLOC-0003': case 'OS-PLUG-GLOC-0008': return 'denied';
    case 2: case 'OS-PLUG-GLOC-0002': return 'unavailable';
    case 3: case 'OS-PLUG-GLOC-0010': return 'timeout';
    case 'OS-PLUG-GLOC-0007': case 'OS-PLUG-GLOC-0009':
    case 'OS-PLUG-GLOC-0016': case 'OS-PLUG-GLOC-0017': return 'disabled';
    case 'OS-PLUG-GLOC-0014': case 'OS-PLUG-GLOC-0015': return 'play-services';
    case 'OS-PLUG-GLOC-0004': case 'OS-PLUG-GLOC-0005': case 'OS-PLUG-GLOC-0006':
    case 'OS-PLUG-GLOC-0011': case 'OS-PLUG-GLOC-0012':
    case 'OS-PLUG-GLOC-0013': case 'OS-PLUG-GLOC-0018': return 'configuration';
    case 'UNAVAILABLE': case 'UNIMPLEMENTED': return 'unsupported';
    default: return 'unknown';
  }
}

function permission(status: PermissionStatus): LocationPermission {
  if (status.location === 'granted') return 'granted';
  if (status.coarseLocation === 'granted') return 'approximate';
  if (status.coarseLocation === 'denied' || status.coarseLocation === 'prompt-with-rationale' ||
      status.location === 'denied' || status.location === 'prompt-with-rationale') return 'denied';
  return 'pending';
}

@Injectable({ providedIn: 'root' })
export class GeolocationService implements OnDestroy {
  private readonly state = new BehaviorSubject<LocationState>({
    position: null, previous: false, permission: 'unknown', availability: 'unknown',
    tracking: 'idle', loading: false, error: null,
  });
  readonly state$ = this.state.asObservable();
  private session = 0;
  private watchId?: string;
  private rejected = false;

  private patch(change: Partial<LocationState>): void {
    this.state.next({ ...this.state.value, ...change });
  }

  private fail(kind: LocationError['kind']): void {
    if (kind === 'denied') this.rejected = true;
    this.patch({
      error: { kind, message: messages[kind] }, loading: false,
      permission: kind === 'denied' ? 'denied' : this.state.value.permission,
      availability: kind === 'disabled' || kind === 'unsupported' ? kind : 'unavailable',
      previous: this.state.value.position !== null,
    });
  }

  // A passive check must never open a permission dialog or start a measurement.
  async refresh(): Promise<void> {
    const { loading, tracking } = this.state.value;
    if (loading || (tracking !== 'idle' && tracking !== 'stopping')) return;
    const token = ++this.session;
    try {
      await this.authorize(token, false);
    } catch (error) {
      if (token === this.session) this.fail(errorKind(error));
    }
  }

  private async authorize(token: number, explicit: boolean): Promise<boolean> {
    const native = Capacitor.isNativePlatform();
    if (!native && !navigator.geolocation) throw { code: 'UNAVAILABLE' };
    // On web only the actual measurement prompts, even without the Permissions API.
    let access: LocationPermission = !native && !navigator.permissions
      ? 'pending' : permission(await Geolocation.checkPermissions());
    if (token !== this.session) return false;
    if (access === 'pending' && this.rejected) access = 'denied';
    if (access === 'pending' && explicit && native) {
      access = permission(await Geolocation.requestPermissions({ permissions: ['location'] }));
      if (token !== this.session) return false;
      if (access === 'pending') access = 'denied';
    }
    if (access === 'denied') {
      this.fail('denied');
      return false;
    }
    this.rejected = false;
    this.patch({ permission: access, error: null, availability: access === 'pending' ? 'unknown' : 'available' });
    return true;
  }

  private publish(position: Position | null): void {
    const coords = position?.coords;
    if (!coords || !Number.isFinite(coords.latitude) || Math.abs(coords.latitude) > 90 ||
        !Number.isFinite(coords.longitude) || Math.abs(coords.longitude) > 180) throw { code: 2 };
    const timestamp = position?.timestamp;
    this.patch({
      position: {
        latitude: coords.latitude, longitude: coords.longitude,
        accuracy: Number.isFinite(coords.accuracy) && coords.accuracy >= 0 ? coords.accuracy : null,
        timestamp: typeof timestamp === 'number' && Number.isFinite(new Date(timestamp).getTime()) ? timestamp : null,
      },
      permission: this.state.value.permission === 'approximate' ? 'approximate' : 'granted',
      availability: 'available', error: null, previous: false, loading: false,
    });
  }

  locate(): Promise<void> {
    return this.measure(false);
  }

  start(): Promise<void> {
    return this.measure(true);
  }

  private async measure(continuous: boolean): Promise<void> {
    if (this.state.value.loading || this.state.value.tracking !== 'idle') return;
    const token = ++this.session;
    this.patch({ loading: true, error: null, tracking: continuous ? 'starting' : 'idle' });
    try {
      if (!await this.authorize(token, true) || token !== this.session) return;
      const options = {
        enableHighAccuracy: this.state.value.permission !== 'approximate',
        timeout: 15_000, maximumAge: 0,
      };
      if (!continuous) {
        const result = await Geolocation.getCurrentPosition(options);
        if (token === this.session) this.publish(result);
        return;
      }

      this.watchId = await Geolocation.watchPosition(
        { ...options, interval: 5000, minimumUpdateInterval: 3000 },
        (position, error) => {
          if (token !== this.session) return;
          try {
            if (error) throw error;
            this.publish(position);
          } catch (failure) {
            this.fail(errorKind(failure));
            void this.stop();
          }
        },
      );
      if (token !== this.session) {
        await this.release();
        return;
      }
      this.patch({ tracking: 'active' });
    } catch (error) {
      if (token === this.session) this.fail(errorKind(error));
    } finally {
      if (continuous && this.watchId === undefined && this.state.value.tracking !== 'idle') {
        this.patch({ tracking: 'idle', loading: false });
      }
    }
  }

  async stop(): Promise<void> {
    const { tracking, position } = this.state.value;
    ++this.session;
    if (tracking === 'stopping') return;
    // Keep the registration slot reserved until a late ID is actually released.
    this.patch({ loading: false, previous: position !== null, tracking: tracking === 'idle' ? 'idle' : 'stopping' });
    if (this.watchId !== undefined) await this.release();
  }

  private async release(): Promise<void> {
    const id = this.watchId;
    if (id === undefined) return;
    try {
      await Geolocation.clearWatch({ id });
    } catch (error) {
      if ((error as { code?: string })?.code !== 'OS-PLUG-GLOC-0012') {
        this.patch({ tracking: 'cleanup', error: { kind: 'cleanup', message: messages.cleanup } });
        return;
      }
    }
    this.watchId = undefined;
    const error = this.state.value.error;
    this.patch({ tracking: 'idle', error: error?.kind === 'cleanup' ? null : error });
  }

  ngOnDestroy(): void {
    void this.stop();
  }
}
