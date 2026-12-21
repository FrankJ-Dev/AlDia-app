import { TestBed } from '@angular/core/testing';
import { App } from '@capacitor/app';
import { BehaviorSubject } from 'rxjs';
import { GeolocationService } from '../../core/services/geolocation.service';
import { LocationPage } from './location.page';
import { LocationPageModule } from './location.module';

vi.mock('@capacitor/app', () => ({ App: { addListener: vi.fn() } }));

describe('LocationPage', () => {
  const initial = {
    permission: 'pending', position: null, tracking: 'idle', availability: 'unknown',
    error: null, previous: false, loading: false,
  };
  const state$ = new BehaviorSubject<unknown>(initial);
  const service = { state$, locate: vi.fn(), start: vi.fn(), stop: vi.fn(), refresh: vi.fn() };
  const remove = vi.fn();
  let change: (state: { isActive: boolean }) => void;

  beforeEach(async () => {
    vi.clearAllMocks();
    state$.next(initial);
    vi.mocked(App.addListener).mockImplementation(async (_, listener) => {
      change = listener as unknown as typeof change;
      return { remove };
    });
    await TestBed.configureTestingModule({
      imports: [LocationPageModule],
      providers: [{ provide: GeolocationService, useValue: service }],
    }).compileComponents();
  });

  it('shows placeholders and identifies the last valid position as previous after failure', async () => {
    const fixture = TestBed.createComponent(LocationPage);
    await fixture.componentInstance.ionViewWillEnter();
    fixture.detectChanges();
    const view = fixture.nativeElement as HTMLElement;
    expect(view.textContent).toContain('No disponible');
    expect(view.textContent).not.toContain('0.000000');
    expect(service.locate).not.toHaveBeenCalled();
    state$.next({ ...initial, previous: true, error: { kind: 'timeout', message: 'Tiempo agotado' },
      position: { latitude: 0, longitude: -2, accuracy: null, timestamp: null } });
    fixture.detectChanges();
    expect(view.textContent).toContain('Lectura anterior');
    expect(view.textContent).toContain('0.000000');
    expect(view.textContent).toContain('Tiempo agotado');
    expect(view.textContent).not.toContain('0 m');
  });

  it('stops on background and tab leave, refreshes without restarting and removes its listener', async () => {
    const page = TestBed.createComponent(LocationPage).componentInstance;
    await page.ionViewWillEnter();
    change({ isActive: false });
    expect(service.stop).toHaveBeenCalledOnce();
    change({ isActive: true });
    expect(service.refresh).toHaveBeenCalledTimes(2);
    expect(service.start).not.toHaveBeenCalled();
    page.ionViewWillLeave();
    expect(service.stop).toHaveBeenCalledTimes(2);
    expect(remove).toHaveBeenCalledOnce();
    change({ isActive: true });
    expect(service.refresh).toHaveBeenCalledTimes(2);
  });

  it('removes a listener resolving after leaving the tab', async () => {
    const page = TestBed.createComponent(LocationPage).componentInstance;
    const entering = page.ionViewWillEnter();
    page.ionViewWillLeave();
    await entering;
    expect(remove).toHaveBeenCalledOnce();
    expect(service.start).not.toHaveBeenCalled();
  });

  it('stops location when opening Sensors and rechecks on return to Map', async () => {
    const page = TestBed.createComponent(LocationPage).componentInstance;
    await page.ionViewWillEnter();
    page.changeSection('sensors');
    expect(page.section).toBe('sensors');
    expect(service.stop).toHaveBeenCalledOnce();
    page.changeSection('map');
    expect(page.section).toBe('map');
    expect(service.refresh).toHaveBeenCalledTimes(2);
    expect(service.start).not.toHaveBeenCalled();
  });
});
