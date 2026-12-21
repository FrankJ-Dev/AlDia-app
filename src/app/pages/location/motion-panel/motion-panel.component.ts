import { Component, inject, Input, OnDestroy } from '@angular/core';
import { MotionService } from '../../../core/services/motion.service';

@Component({
  selector: 'app-motion-panel',
  templateUrl: './motion-panel.component.html',
  styleUrls: ['./motion-panel.component.scss'],
  standalone: false,
})
export class MotionPanelComponent implements OnDestroy {
  private readonly motion = inject(MotionService);
  private enabled = false;

  @Input()
  set active(value: boolean) {
    this.enabled = value;
    if (!value) this.stop();
  }
  get active(): boolean {
    return this.enabled;
  }

  readonly state$ = this.motion.state$;
  readonly statuses = {
    idle: 'Acelerómetro detenido',
    waiting: 'Esperando mediciones…',
    reading: 'Acelerómetro activo',
    stopping: 'Deteniendo el acelerómetro…',
    cleanup: 'No se pudo detener el acelerómetro. Reintenta detenerlo.',
  };
  readonly errors = {
    denied: 'No se concedió el permiso de movimiento. Comprueba los permisos del dispositivo y vuelve a intentarlo.',
    unavailable: 'No se recibieron mediciones. Comprueba que el dispositivo y el navegador admitan el acelerómetro.',
  };
  readonly sources = [
    { key: 'acceleration', label: 'Aceleración sin gravedad' },
    { key: 'accelerationIncludingGravity', label: 'Aceleración con gravedad' },
  ] as const;
  readonly measures = [
    { key: 'x', label: 'Eje X' },
    { key: 'y', label: 'Eje Y' },
    { key: 'z', label: 'Eje Z' },
    { key: 'magnitude', label: 'Magnitud' },
  ] as const;

  start(): void {
    if (this.active) void this.motion.start();
  }

  stop(): void {
    void this.motion.stop();
  }

  ngOnDestroy(): void {
    this.stop();
  }
}
