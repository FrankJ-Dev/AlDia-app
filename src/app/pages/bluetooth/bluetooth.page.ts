import { Component, HostListener } from '@angular/core';
import { ToastController } from '@ionic/angular/lazy';
import { BluetoothService, BluetoothState, NearbyDevice } from '../../core/services/bluetooth.service';

@Component({
  selector: 'app-bluetooth',
  templateUrl: './bluetooth.page.html',
  styleUrls: ['./bluetooth.page.scss'],
  standalone: false,
})
export class BluetoothPage {
  private visible = false;
  readonly state$ = this.bluetooth.state$;
  readonly devices$ = this.bluetooth.devices$;
  readonly connectedId$ = this.bluetooth.connectedId$;
  readonly scanning$ = this.bluetooth.scanning$;
  errorMessage = '';

  constructor(readonly bluetooth: BluetoothService, private readonly toastController: ToastController) {}

  ionViewWillEnter(): void {
    this.visible = true;
    void this.refreshState();
  }

  ionViewWillLeave(): void {
    this.visible = false;
    void this.bluetooth.leave().catch(error => this.errorMessage = this.message(error));
  }

  @HostListener('document:visibilitychange')
  @HostListener('document:resume')
  onResume(): void {
    if (this.visible && !document.hidden) void this.refreshState();
  }

  async refreshState(): Promise<void> {
    this.errorMessage = '';
    try {
      await this.bluetooth.initialize();
    } catch (error) {
      this.errorMessage = this.message(error);
    }
  }

  async enableBluetooth(): Promise<void> {
    this.errorMessage = '';
    try {
      await this.bluetooth.enableBluetooth();
      await this.showToast('Bluetooth está listo para buscar dispositivos.');
    } catch (error) {
      this.errorMessage = this.message(error);
    }
  }

  async startScan(): Promise<void> {
    this.errorMessage = '';
    try {
      await this.bluetooth.scan();
    } catch (error) {
      this.errorMessage = this.message(error);
    }
  }

  async stopScan(): Promise<void> {
    try {
      await this.bluetooth.stopScan();
    } catch (error) {
      this.errorMessage = this.message(error);
    }
  }

  async connect(device: NearbyDevice): Promise<void> {
    this.errorMessage = '';
    try {
      await this.bluetooth.connect(device);
      await this.showToast(`Conectado a ${device.name}.`);
    } catch (error) {
      this.errorMessage = this.message(error);
    }
  }

  async disconnect(): Promise<void> {
    this.errorMessage = '';
    try {
      await this.bluetooth.disconnect();
      await this.showToast('Dispositivo desconectado.');
    } catch (error) {
      this.errorMessage = this.message(error);
    }
  }

  stateLabel(state: BluetoothState): string {
    const labels: Record<BluetoothState, string> = {
      checking: 'Comprobando…', ready: 'Bluetooth activado', disabled: 'Bluetooth desactivado',
      unsupported: 'Requiere un dispositivo Android', error: 'No disponible',
    };
    return labels[state];
  }

  signalLabel(rssi: number | null): string {
    if (rssi === null) return 'Señal BLE';
    if (rssi >= -60) return 'Señal excelente';
    if (rssi >= -75) return 'Señal buena';
    return 'Señal débil';
  }

  private async showToast(message: string): Promise<void> {
    const toast = await this.toastController.create({ message, duration: 2200, position: 'bottom', color: 'success' });
    await toast.present();
  }

  private message(error: unknown): string {
    return error instanceof Error ? error.message : 'Ocurrió un error inesperado con Bluetooth.';
  }
}
