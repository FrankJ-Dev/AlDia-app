import {
  ChangeDetectorRef, Component, ElementRef, Input, OnChanges, OnDestroy, OnInit, ViewChild, inject, signal,
} from '@angular/core';
import * as L from 'leaflet';
import type { GeofenceConfig, GeofenceResult, GeoPoint } from '../../../core/models/geofence.model';
import type { LocationReading } from '../../../core/models/location.model';
import { GeofenceService, isValidAccuracy } from '../../../core/services/geofence.service';
import { isValidPoint } from '../../../core/utils/haversine.util';

const locationZoom = 16;
const pointOf = ({ latitude, longitude }: GeoPoint): L.LatLngTuple => [latitude, longitude];

@Component({
  selector: 'app-location-map',
  templateUrl: './location-map.component.html',
  styleUrl: './location-map.component.scss',
  providers: [GeofenceService],
  standalone: false,
})
export class LocationMapComponent implements OnInit, OnChanges, OnDestroy {
  @Input() position: LocationReading | null = null;
  @ViewChild('mapContainer', { static: true }) private container!: ElementRef<HTMLDivElement>;

  protected readonly geofence = inject(GeofenceService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  protected readonly tileStatus = signal<'loading' | 'ready' | 'error'>('loading');
  protected readonly statusLabel = {
    unavailable: 'Sin ubicación actual', uncertain: 'Estado indeterminado',
    inside: 'Dentro de la geocerca', outside: 'Fuera de la geocerca',
  };
  protected result: GeofenceResult = this.geofence.evaluate(null);
  protected picking = false;
  protected invalidRadius = false;
  protected readonly toast = signal<string | null>(null);
  private map?: L.Map;
  private tiles?: L.TileLayer;
  private marker?: L.CircleMarker;
  private precision?: L.Circle;
  private outline?: L.Circle;
  private centered = false;

  protected get current(): LocationReading | null {
    return this.position && isValidPoint(this.position) ? this.position : null;
  }

  ngOnInit(): void {
    this.map = L.map(this.container.nativeElement).setView([20, 0], 2);
    this.map.on('click', this.pickOnMap);
    this.drawPosition();
    this.tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    });
    this.tiles.on('loading', this.onTilesLoading);
    this.tiles.on('load', this.onTilesLoad);
    this.tiles.on('tileerror', this.onTileError);
    this.tiles.addTo(this.map);
  }

  ngOnChanges(): void {
    this.drawPosition();
    this.evaluateFence();
  }

  ngOnDestroy(): void {
    this.dismissToast();
    this.tiles?.off('loading', this.onTilesLoading);
    this.tiles?.off('load', this.onTilesLoad);
    this.tiles?.off('tileerror', this.onTileError);
    this.map?.off('click', this.pickOnMap);
    this.map?.remove();
    this.map = this.tiles = this.marker = this.precision = this.outline = undefined;
  }

  refreshSize(): void {
    this.map?.invalidateSize({ pan: false });
  }

  protected recenter(): void {
    const position = this.current;
    if (position) this.map?.setView(pointOf(position), locationZoom);
  }

  protected useCurrent(): void {
    const position = this.current;
    if (position) this.setCenter(position);
  }

  protected updateRadius(radius: number): void {
    const previous = this.geofence.config;
    this.invalidRadius = !this.geofence.setRadius(radius);
    this.configChanged(previous);
  }

  protected toggleFence(): void {
    const previous = this.geofence.config;
    this.geofence.setEnabled(!previous.enabled);
    this.configChanged(previous);
  }

  protected dismissToast(): void {
    this.toast.set(null);
  }

  private readonly onTilesLoading = () => this.tileStatus.set('loading');
  private readonly onTileError = () => this.tileStatus.set('error');
  // Leaflet's load event also fires when a batch contains failed tiles.
  private readonly onTilesLoad = () => this.tileStatus.update((state) => state === 'error' ? state : 'ready');

  private readonly pickOnMap = ({ latlng }: L.LeafletMouseEvent) => {
    if (!this.picking) return;
    const { lat, lng } = latlng.wrap();
    this.setCenter({ latitude: lat, longitude: lng });
    this.changeDetector.markForCheck();
  };

  private setCenter(center: GeoPoint): void {
    const previous = this.geofence.config;
    if (!this.geofence.setCenter(center)) return;
    this.picking = false;
    this.configChanged(previous);
  }

  private configChanged(previous: GeofenceConfig): void {
    const config = this.geofence.config;
    if (previous === config || !this.map) return;
    const { center, enabled, radius } = config;
    this.dismissToast();
    if (center && enabled) {
      const point = pointOf(center);
      if (this.outline) this.outline.setLatLng(point).setRadius(radius);
      else this.outline = L.circle(point, {
        radius, color: '#b45309', dashArray: '6 4', fillOpacity: 0.09, interactive: false,
      }).addTo(this.map);
    } else {
      this.outline?.remove();
      this.outline = undefined;
    }
    this.evaluateFence();
  }

  private evaluateFence(): void {
    this.result = this.geofence.evaluate(this.current);
    const { transition } = this.result;
    if (!transition) return;
    this.toast.set(transition === 'inside' ? 'Entraste en la geocerca.' : 'Saliste de la geocerca.');
  }

  private drawPosition(): void {
    if (!this.map) return;
    const position = this.current;
    if (!position) {
      this.marker?.remove();
      this.precision?.remove();
      this.marker = this.precision = undefined;
      return;
    }
    const point = pointOf(position);
    const { accuracy } = position;
    if (isValidAccuracy(accuracy)) {
      if (this.precision) this.precision.setLatLng(point).setRadius(accuracy);
      else this.precision = L.circle(point, {
        radius: accuracy, color: '#1d4ed8', weight: 1, fillOpacity: 0.15, interactive: false,
      }).addTo(this.map);
    } else {
      this.precision?.remove();
      this.precision = undefined;
    }
    if (this.marker) this.marker.setLatLng(point);
    else this.marker = L.circleMarker(point, {
      radius: 7, color: '#fff', weight: 2, fillColor: '#1d4ed8', fillOpacity: 1, interactive: false,
    }).addTo(this.map);
    if (!this.centered) {
      this.recenter();
      this.centered = true;
    }
  }
}
