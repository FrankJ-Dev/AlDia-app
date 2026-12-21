import { GeofenceService } from './geofence.service';
import type { LocationReading } from '../models/location.model';
import { haversineDistance } from '../utils/haversine.util';

const reading = (longitude: number, accuracy: number | null = 0): LocationReading =>
  ({ latitude: 0, longitude, accuracy, timestamp: null });
const center = reading(0);

describe('GeofenceService', () => {
  let fence: GeofenceService;

  beforeEach(() => {
    fence = new GeofenceService();
    fence.setCenter(center);
    fence.setEnabled(true);
  });

  it('uses the 6,371,000 m Earth radius, including antipodes and the date line', () => {
    expect(haversineDistance(center, reading(90))).toBeCloseTo(6371000 * Math.PI / 2, 5);
    expect(haversineDistance(center, reading(180))).toBeCloseTo(6371000 * Math.PI, 5);
    expect(haversineDistance(reading(179), reading(-179))).toBeCloseTo(6371000 * Math.PI / 90, 5);
    expect(haversineDistance(center, center)).toBe(0);
  });

  it('defaults to 100 m and leaves a rejected radius or center unchanged', () => {
    expect(fence.config.radius).toBe(100);
    expect(fence.setRadius(150.5)).toBe(true);
    for (const invalid of [0, -1, NaN, Infinity, -Infinity]) {
      expect(fence.setRadius(invalid)).toBe(false);
    }
    expect(fence.setCenter({ latitude: 91, longitude: 0 })).toBe(false);
    expect(fence.setCenter(reading(181))).toBe(false);
    expect(fence.config).toEqual({ center: { latitude: 0, longitude: 0 }, radius: 150.5, enabled: true });
    expect(fence.evaluate(center)).toEqual({ status: 'inside', distance: 0, transition: null });
    const unconfigured = new GeofenceService();
    unconfigured.setEnabled(true);
    expect(unconfigured.config.enabled).toBe(false);
  });

  it('includes the boundary and requires the entire accuracy interval to confirm a side', () => {
    const boundary = reading(0.001);
    const distance = haversineDistance(center, boundary);
    fence.setRadius(distance);
    expect(fence.evaluate(boundary)).toEqual({ status: 'inside', distance, transition: null });
    expect(fence.evaluate({ ...boundary, accuracy: 1 }))
      .toEqual({ status: 'uncertain', distance, transition: null });
    expect(fence.evaluate(reading(0, distance)))
      .toEqual({ status: 'inside', distance: 0, transition: null });
    fence.setRadius(distance - 1);
    expect(fence.evaluate({ ...boundary, accuracy: 1 }).status).toBe('uncertain');
    expect(fence.evaluate({ ...boundary, accuracy: 0.99 }).status).toBe('outside');
  });

  it('keeps unknown accuracy uncertain and invalid or unavailable fixes without a distance', () => {
    for (const invalid of [null, reading(NaN), reading(181), { ...center, latitude: Infinity }]) {
      expect(fence.evaluate(invalid)).toEqual({ status: 'unavailable', distance: null, transition: null });
    }
    for (const accuracy of [null, -1, NaN, Infinity]) {
      expect(fence.evaluate(reading(0, accuracy)))
        .toEqual({ status: 'uncertain', distance: 0, transition: null });
    }
  });

  it('alerts only when confirmed sides change and resets the baseline on reconfiguration', () => {
    const outside = reading(0.002, 5);
    expect(fence.evaluate(outside)).toMatchObject({ status: 'outside', transition: null });
    expect(fence.evaluate(outside).transition).toBeNull();
    expect(fence.evaluate(null).transition).toBeNull();
    expect(fence.evaluate(reading(0.001, 30))).toMatchObject({ status: 'uncertain', transition: null });
    expect(fence.evaluate(center).transition).toBe('inside');
    expect(fence.evaluate(center).transition).toBeNull();
    expect(fence.evaluate(outside).transition).toBe('outside');
    fence.setRadius(300);
    expect(fence.evaluate(outside)).toMatchObject({ status: 'inside', transition: null });
    fence.setCenter(reading(0.02));
    expect(fence.evaluate(outside)).toMatchObject({ status: 'outside', transition: null });
    fence.setEnabled(false);
    expect(fence.evaluate(outside)).toEqual({ status: 'unavailable', distance: null, transition: null });
    fence.setEnabled(true);
    expect(fence.evaluate(reading(0.02))).toMatchObject({ status: 'inside', transition: null });
  });
});
