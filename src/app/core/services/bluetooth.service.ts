import { Injectable, OnDestroy } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { BleClient } from '@capacitor-community/bluetooth-le';
import { BehaviorSubject } from 'rxjs';

export interface NearbyDevice {
  id: string;
  name: string;
  rssi: number | null;
  services: string[];
}

export type BluetoothState = 'checking' | 'ready' | 'disabled' | 'unsupported' | 'error';

@Injectable({ providedIn: 'root' })
export class BluetoothService implements OnDestroy {
  private readonly stateSubject = new BehaviorSubject<BluetoothState>('checking');
  readonly state$ = this.stateSubject.asObservable();
  private readonly devicesSubject = new BehaviorSubject<NearbyDevice[]>([]);
  readonly devices$ = this.devicesSubject.asObservable();
  private readonly connectedIdSubject = new BehaviorSubject<string | null>(null);
  readonly connectedId$ = this.connectedIdSubject.asObservable();
  private readonly scanningSubject = new BehaviorSubject(false);
  readonly scanning$ = this.scanningSubject.asObservable();
  private initialized = false;
  private listening = false;
  private operations = Promise.resolve();
  private timeout?: ReturnType<typeof setTimeout>;
  private scanSession = 0;
  private connectionSession = 0;
  private listenerSession = 0;
  private needsStop = false;

  private enqueue<T>(work: () => Promise<T>): Promise<T> {
    const result = this.operations.then(work);
    this.operations = result.then(() => undefined, () => undefined);
    return result;
  }

  get isAndroid(): boolean {
    return Capacitor.getPlatform() === 'android';
  }

  get isNative(): boolean {
    return Capacitor.isNativePlatform();
  }

  initialize(): Promise<BluetoothState> {
    return this.enqueue(() => this.refresh());
  }

  private async refresh(): Promise<BluetoothState> {
    if (!this.isNative) {
      this.stateSubject.next('unsupported');
      return 'unsupported';
    }

    try {
      if (!this.initialized) {
        await BleClient.initialize({ androidNeverForLocation: this.isAndroid });
        this.initialized = true;
      }
      if (!this.listening) {
        const session = ++this.listenerSession;
        try {
          await BleClient.startEnabledNotifications(enabled => {
            if (session !== this.listenerSession) return;
            this.adapterChanged(enabled);
            if (!enabled) this.stopInBackground();
          });
        } catch (error) {
          // The plugin registers the JS callback before native startup resolves.
          this.listenerSession++;
          await BleClient.stopEnabledNotifications();
          throw error;
        }
        this.listening = true;
      }
      const enabled = await BleClient.isEnabled();
      this.adapterChanged(enabled);
      if (!enabled) await this.finishScan();
      return this.stateSubject.value;
    } catch {
      this.stateSubject.next('error');
      throw new Error('No se pudo inicializar BLE. Revisa los permisos y que el equipo tenga Bluetooth.');
    }
  }

  private adapterChanged(enabled: boolean): void {
    this.stateSubject.next(enabled ? 'ready' : 'disabled');
    if (enabled) return;
    this.connectionSession++;
    this.connectedIdSubject.next(null);
    this.devicesSubject.next([]);
    this.resetScan();
  }

  async enableBluetooth(): Promise<void> {
    if (!this.isAndroid) throw new Error('La activación desde la app está disponible en Android.');
    await this.enqueue(async () => {
      if (await this.refresh() !== 'ready') await BleClient.requestEnable();
      if (await this.refresh() !== 'ready') throw new Error('Bluetooth sigue desactivado.');
    });
  }

  scan(timeoutMs = 15_000): Promise<void> {
    return this.enqueue(() => this.beginScan(timeoutMs));
  }

  private async beginScan(timeoutMs: number): Promise<void> {
    if (this.scanningSubject.value) return;
    if (this.needsStop) await this.finishScan();
    const state = await this.refresh();
    if (state !== 'ready') throw new Error('Activa Bluetooth antes de buscar dispositivos.');

    const session = ++this.scanSession;
    this.devicesSubject.next([]);
    this.needsStop = true;
    this.scanningSubject.next(true);
    try {
      await BleClient.requestLEScan({}, (result) => {
        if (session !== this.scanSession) return;
        const device = result.device;
        const current = this.devicesSubject.value;
        const found: NearbyDevice = {
          id: device.deviceId,
          name: result.localName || device.name || 'Dispositivo sin nombre',
          rssi: result.rssi ?? null,
          services: result.uuids ?? device.uuids ?? [],
        };
        const existingIndex = current.findIndex((item) => item.id === found.id);
        if (existingIndex < 0) this.devicesSubject.next([...current, found]);
        else this.devicesSubject.next(current.map((item, index) => index === existingIndex ? found : item));
      });
      if (session === this.scanSession) {
        this.timeout = setTimeout(() => this.stopInBackground(), timeoutMs);
      }
    } catch {
      await this.finishScan();
      throw new Error('No fue posible iniciar el escaneo. Comprueba los permisos, el Bluetooth y la ubicación del dispositivo si Android la requiere.');
    }
  }

  private resetScan(): void {
    this.scanSession++;
    clearTimeout(this.timeout);
    this.scanningSubject.next(false);
  }

  private stopInBackground(): void {
    void this.stopScan().catch(() => this.stateSubject.next('error'));
  }

  stopScan(): Promise<void> {
    return this.enqueue(() => this.finishScan());
  }

  private async finishScan(): Promise<void> {
    this.resetScan();
    if (!this.needsStop) return;
    await BleClient.stopLEScan();
    this.needsStop = false;
  }

  connect(device: NearbyDevice): Promise<void> {
    return this.enqueue(async () => {
      await this.finishScan();
      if (await this.refresh() !== 'ready') throw new Error('Activa Bluetooth antes de conectar.');
      if (this.connectedIdSubject.value === device.id) return;
      await this.disconnectCurrent();
      const session = ++this.connectionSession;
      try {
        await BleClient.connect(device.id, () => {
          if (session !== this.connectionSession) return;
          this.connectionSession++;
          this.connectedIdSubject.next(null);
        });
      } catch {
        throw new Error(`No se pudo conectar con ${device.name}. Puede que el periférico haya dejado de anunciarse.`);
      }
      if (session !== this.connectionSession) throw new Error('Se perdió la conexión Bluetooth.');
      this.connectedIdSubject.next(device.id);
    });
  }

  disconnect(): Promise<void> {
    return this.enqueue(() => this.disconnectCurrent());
  }

  private async disconnectCurrent(): Promise<void> {
    const deviceId = this.connectedIdSubject.value;
    if (!deviceId) return;
    await BleClient.disconnect(deviceId);
    this.connectionSession++;
    this.connectedIdSubject.next(null);
  }

  leave(): Promise<void> {
    return this.enqueue(async () => {
      try {
        await this.finishScan();
      } finally {
        if (this.listening) {
          await BleClient.stopEnabledNotifications();
          this.listenerSession++;
          this.listening = false;
        }
      }
    });
  }

  ngOnDestroy(): void {
    void this.leave().catch(() => this.stateSubject.next('error'));
    void this.disconnect().catch(() => this.stateSubject.next('error'));
  }
}
