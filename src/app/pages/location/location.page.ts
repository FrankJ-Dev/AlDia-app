import { Component, inject, OnDestroy, signal, ViewChild } from '@angular/core';
import { App } from '@capacitor/app';
import type { PluginListenerHandle } from '@capacitor/core';
import { GeolocationService } from '../../core/services/geolocation.service';
import { LocationMapComponent } from './location-map/location-map.component';

@Component({
  selector: 'app-location',
  templateUrl: './location.page.html',
  styleUrls: ['./location.page.scss'],
  standalone: false,
})
export class LocationPage implements OnDestroy {
  readonly location = inject(GeolocationService);
  @ViewChild(LocationMapComponent) private map?: LocationMapComponent;
  readonly permissions = {
    unknown: 'Sin comprobar', pending: 'Pendiente', denied: 'Denegado',
    approximate: 'Ubicación aproximada', granted: 'Concedido',
  };
  readonly availability = {
    unknown: 'Sin comprobar', available: 'Disponible', disabled: 'Servicios desactivados',
    unsupported: 'No compatible', unavailable: 'No disponible',
  };
  readonly tracking = {
    idle: 'Seguimiento detenido', starting: 'Iniciando seguimiento', active: 'Seguimiento activo',
    stopping: 'Deteniendo seguimiento', cleanup: 'Detención pendiente',
  };
  private listener?: PluginListenerHandle;
  private visit = 0;
  visible = false;
  readonly active = signal(false);
  listenerError = false;
  section: 'map' | 'sensors' = 'map';

  changeSection(value: string | number | undefined): void {
    if ((value !== 'map' && value !== 'sensors') || value === this.section) return;
    this.section = value;
    if (value === 'sensors') void this.location.stop();
    else if (this.active()) void this.location.refresh();
  }

  async ionViewWillEnter(): Promise<void> {
    if (this.visible) return;
    this.visible = true;
    this.listenerError = false;
    const visit = ++this.visit;
    let foreground = !document.hidden;
    try {
      const listener = await App.addListener('appStateChange', ({ isActive }) => {
        if (visit !== this.visit) return;
        foreground = isActive;
        this.active.set(isActive && !!this.listener);
        if (!isActive) void this.location.stop();
        else if (this.active() && this.section === 'map') void this.location.refresh();
      });
      if (visit !== this.visit) {
        await listener.remove();
        return;
      }
      this.listener = listener;
      this.active.set(foreground);
      if (foreground && this.section === 'map') await this.location.refresh();
    } catch {
      if (visit === this.visit) {
        this.visible = false;
        this.active.set(false);
        this.listenerError = true;
      }
    }
  }

  ionViewWillLeave(): void {
    if (!this.visible) return;
    this.visible = false;
    this.active.set(false);
    this.visit++;
    void this.location.stop();
    void this.listener?.remove();
    this.listener = undefined;
  }

  ionViewDidEnter(): void {
    this.map?.refreshSize();
  }

  ngOnDestroy(): void {
    this.ionViewWillLeave();
  }
}
