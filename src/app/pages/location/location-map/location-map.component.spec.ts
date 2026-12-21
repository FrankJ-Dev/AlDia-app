import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular/lazy';
import * as L from 'leaflet';
import type { LocationReading } from '../../../core/models/location.model';
import { LocationMapComponent } from './location-map.component';

vi.mock('leaflet', () => ({ map: vi.fn(), tileLayer: vi.fn(), circleMarker: vi.fn(), circle: vi.fn() }));

const reading = (longitude: number, accuracy: number | null = 5): LocationReading =>
  ({ latitude: 0, longitude, accuracy, timestamp: null });
const layer = () => ({
  addTo: vi.fn().mockReturnThis(), remove: vi.fn(),
  setLatLng: vi.fn().mockReturnThis(), setRadius: vi.fn().mockReturnThis(),
});

describe('LocationMapComponent', () => {
  let fixture: ComponentFixture<LocationMapComponent>;
  let view: HTMLElement;
  const map = {
    on: vi.fn().mockReturnThis(), off: vi.fn().mockReturnThis(), setView: vi.fn().mockReturnThis(),
    invalidateSize: vi.fn(), remove: vi.fn(),
  };
  const tiles = { ...layer(), on: vi.fn().mockReturnThis(), off: vi.fn().mockReturnThis() };
  const marker = layer();
  const accuracy = layer();
  const circle = layer();

  function fix(position: LocationReading | null) {
    fixture.componentRef.setInput('position', position);
    fixture.detectChanges();
  }

  function button(text: string) {
    const control = Array.from(view.querySelectorAll('button')).find((item) => item.textContent?.trim() === text);
    expect(control, text).toBeDefined();
    return control!;
  }

  function press(text: string) {
    button(text).click();
    fixture.detectChanges();
  }

  function tileEvent(event: string) {
    const callback = tiles.on.mock.calls.find(([type]) => type === event)?.[1];
    expect(callback, event).toBeTypeOf('function');
    callback();
    fixture.detectChanges();
  }

  function toast(): string | null {
    const element = view.querySelector('ion-toast') as HTMLIonToastElement;
    return element.isOpen && typeof element.message === 'string' ? element.message : null;
  }

  beforeEach(async () => {
    vi.clearAllMocks();
    vi.mocked(L.map).mockReturnValue(map as unknown as L.Map);
    vi.mocked(L.tileLayer).mockReturnValue(tiles as unknown as L.TileLayer);
    vi.mocked(L.circleMarker).mockReturnValue(marker as unknown as L.CircleMarker);
    vi.mocked(L.circle).mockImplementation((_, options: L.CircleMarkerOptions | number | undefined) =>
      (typeof options === 'object' && options.dashArray ? circle : accuracy) as unknown as L.Circle);
    await TestBed.configureTestingModule({ declarations: [LocationMapComponent], imports: [IonicModule.forRoot()] }).compileComponents();
    fixture = TestBed.createComponent(LocationMapComponent);
    view = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('starts at world view with attribution and tracks tiles independently of location', () => {
    expect(L.map).toHaveBeenCalledExactlyOnceWith(view.querySelector('[aria-label="Mapa de ubicación"]'));
    expect(map.setView).toHaveBeenCalledExactlyOnceWith([20, 0], 2);
    expect(L.tileLayer).toHaveBeenCalledExactlyOnceWith('https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      expect.objectContaining({ attribution: expect.stringContaining('OpenStreetMap') }));
    expect(tiles.addTo).toHaveBeenCalledWith(map);
    expect(L.circleMarker).not.toHaveBeenCalled();
    expect(view.textContent).toContain('Cargando mapa…');
    fix(reading(2));
    expect(L.circleMarker).toHaveBeenCalledWith([0, 2], expect.anything());
    tileEvent('tileerror');
    tileEvent('load');
    expect(view.textContent).toContain('No se pudieron cargar las teselas del mapa.');
    expect(button('Recentrar mapa').disabled).toBe(false);
    expect(marker.remove).not.toHaveBeenCalled();
    tileEvent('loading');
    expect(view.textContent).toContain('Cargando mapa…');
    tileEvent('load');
    expect(view.textContent).not.toContain('Cargando mapa…');
    expect(view.textContent).not.toContain('No se pudieron cargar las teselas del mapa.');
  });

  it('reuses the marker and accuracy layers and does not recenter each fix', () => {
    fix(reading(1));
    expect(map.setView).toHaveBeenLastCalledWith([0, 1], 16);
    expect(L.circle).toHaveBeenCalledWith([0, 1], expect.objectContaining({ radius: 5 }));
    fix(reading(2, 12));
    expect(L.circleMarker).toHaveBeenCalledOnce();
    expect(marker.setLatLng).toHaveBeenCalledWith([0, 2]);
    expect(accuracy.setLatLng).toHaveBeenCalledWith([0, 2]);
    expect(accuracy.setRadius).toHaveBeenCalledWith(12);
    expect(map.setView).toHaveBeenCalledTimes(2);
    press('Recentrar mapa');
    expect(map.setView).toHaveBeenLastCalledWith([0, 2], 16);
    fix(reading(3, null));
    expect(accuracy.remove).toHaveBeenCalledOnce();
    fix(null);
    expect(marker.remove).toHaveBeenCalledOnce();
    expect(button('Recentrar mapa').disabled).toBe(true);
  });

  it('supports both center choices, rejects invalid edits, and toasts only confirmed transitions', () => {
    const radius = view.querySelector('input[type=number]') as HTMLInputElement;
    expect(radius.valueAsNumber).toBe(100);
    expect(button('Activar geocerca').disabled).toBe(true);
    const click = map.on.mock.calls.find(([type]) => type === 'click')?.[1];
    expect(click).toBeTypeOf('function');
    const point = { latlng: { wrap: () => ({ lat: 0, lng: 0.01 }) } };
    click(point);
    expect(button('Activar geocerca').disabled).toBe(true);
    press('Elegir centro en el mapa');
    click(point);
    fixture.detectChanges();
    expect(button('Activar geocerca').disabled).toBe(false);
    expect(view.textContent).toContain('Centro: 0.000000°, 0.010000°');
    fix(reading(0));
    press('Usar ubicación actual');
    press('Activar geocerca');
    expect(L.circle).toHaveBeenCalledWith([0, 0],
      expect.objectContaining({ radius: 100, dashArray: expect.any(String) }));
    expect(view.textContent).toContain('0 m');
    expect(toast()).toBeNull();
    for (const value of ['', '0', '-1']) {
      radius.value = value;
      radius.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(radius.getAttribute('aria-invalid')).toBe('true');
      expect(circle.setRadius).not.toHaveBeenCalled();
    }
    radius.value = '150';
    radius.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(radius.getAttribute('aria-invalid')).toBe('false');
    expect(circle.setRadius).toHaveBeenCalledWith(150);
    fix(reading(0.0014, 30));
    expect(view.textContent).toContain('Estado indeterminado');
    expect(toast()).toBeNull();
    fix(reading(0.002));
    expect(toast()).toBe('Saliste de la geocerca.');
    view.querySelector('ion-toast')!.dispatchEvent(new Event('didDismiss'));
    fix(reading(0.002));
    expect(toast()).toBeNull();
    fix(reading(0));
    expect(toast()).toBe('Entraste en la geocerca.');
    press('Desactivar geocerca');
    expect(circle.remove).toHaveBeenCalledOnce();
    expect(toast()).toBeNull();
  });

  it('invalidates size on request and removes old map listeners before reconstructing on reentry', () => {
    fixture.componentInstance.refreshSize();
    expect(map.invalidateSize).toHaveBeenCalledExactlyOnceWith({ pan: false });
    fixture.destroy();
    expect(tiles.off.mock.calls).toEqual(tiles.on.mock.calls);
    expect(map.off.mock.calls).toEqual(map.on.mock.calls);
    expect(map.remove).toHaveBeenCalledOnce();
    fixture.componentInstance.refreshSize();
    expect(map.invalidateSize).toHaveBeenCalledOnce();
    const reentered = { ...map, remove: vi.fn() };
    vi.mocked(L.map).mockReturnValueOnce(reentered as unknown as L.Map);
    const next = TestBed.createComponent(LocationMapComponent);
    next.detectChanges();
    expect(L.map).toHaveBeenCalledTimes(2);
    expect(L.circleMarker).not.toHaveBeenCalled();
    next.destroy();
    expect(map.remove).toHaveBeenCalledOnce();
    expect(reentered.remove).toHaveBeenCalledOnce();
  });
});
