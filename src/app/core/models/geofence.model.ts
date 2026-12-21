export interface GeoPoint {
  readonly latitude: number;
  readonly longitude: number;
}

export interface GeofenceConfig {
  readonly center: GeoPoint | null;
  readonly radius: number;
  readonly enabled: boolean;
}

export type ConfirmedStatus = 'inside' | 'outside';

export interface GeofenceResult {
  readonly status: ConfirmedStatus | 'uncertain' | 'unavailable';
  readonly distance: number | null;
  readonly transition: ConfirmedStatus | null;
}
