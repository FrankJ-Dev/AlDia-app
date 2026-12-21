import { Injectable } from '@angular/core';
import type { ConfirmedStatus, GeofenceConfig, GeofenceResult, GeoPoint } from '../models/geofence.model';
import type { LocationReading } from '../models/location.model';
import { haversineDistance, isValidPoint } from '../utils/haversine.util';

export function isValidAccuracy(accuracy: number | null): accuracy is number {
  return accuracy !== null && Number.isFinite(accuracy) && accuracy >= 0;
}

@Injectable()
export class GeofenceService {
  private settings: GeofenceConfig = { center: null, radius: 100, enabled: false };
  private lastConfirmed: ConfirmedStatus | null = null;

  get config(): GeofenceConfig { return this.settings; }

  setCenter(center: GeoPoint): boolean {
    if (!isValidPoint(center)) return false;
    const { latitude, longitude } = center;
    const previous = this.settings.center;
    if (previous?.latitude !== latitude || previous?.longitude !== longitude) {
      this.configure({ center: { latitude, longitude } });
    }
    return true;
  }

  setRadius(radius: number): boolean {
    if (!Number.isFinite(radius) || radius <= 0) return false;
    if (this.settings.radius !== radius) this.configure({ radius });
    return true;
  }

  setEnabled(enabled: boolean): void {
    if ((!enabled || this.settings.center) && this.settings.enabled !== enabled) {
      this.configure({ enabled });
    }
  }

  evaluate(position: LocationReading | null): GeofenceResult {
    const { center, enabled, radius } = this.settings;
    if (!enabled || !center || !position || !isValidPoint(position)) {
      return { status: 'unavailable', distance: null, transition: null };
    }
    const distance = haversineDistance(center, position);
    const { accuracy } = position;
    if (isValidAccuracy(accuracy)) {
      if (distance + accuracy <= radius) return this.confirm('inside', distance);
      if (distance - accuracy > radius) return this.confirm('outside', distance);
    }
    return { status: 'uncertain', distance, transition: null };
  }

  private configure(change: Partial<GeofenceConfig>): void {
    this.settings = { ...this.settings, ...change };
    this.lastConfirmed = null;
  }

  private confirm(status: ConfirmedStatus, distance: number): GeofenceResult {
    const transition = this.lastConfirmed && this.lastConfirmed !== status ? status : null;
    this.lastConfirmed = status;
    return { status, distance, transition };
  }
}
