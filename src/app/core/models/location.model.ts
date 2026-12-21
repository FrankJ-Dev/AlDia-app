export interface LocationReading {
  readonly latitude: number;
  readonly longitude: number;
  readonly accuracy: number | null;
  readonly timestamp: number | null;
}

export type LocationPermission = 'unknown' | 'pending' | 'denied' | 'approximate' | 'granted';
export type TrackingState = 'idle' | 'starting' | 'active' | 'stopping' | 'cleanup';
export type Availability = 'unknown' | 'available' | 'disabled' | 'unavailable' | 'unsupported';

export interface LocationError {
  readonly kind: 'denied' | 'disabled' | 'unavailable' | 'timeout' | 'play-services' |
    'configuration' | 'unsupported' | 'unknown' | 'cleanup';
  readonly message: string;
}

export interface LocationState {
  readonly position: LocationReading | null;
  readonly previous: boolean;
  readonly permission: LocationPermission;
  readonly availability: Availability;
  readonly loading: boolean;
  readonly tracking: TrackingState;
  readonly error: LocationError | null;
}
