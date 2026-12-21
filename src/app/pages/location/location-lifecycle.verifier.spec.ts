import { TestBed } from '@angular/core/testing';
import { App } from '@capacitor/app';
import { BehaviorSubject } from 'rxjs';
import { GeolocationService } from '../../core/services/geolocation.service';
import { MotionService } from '../../core/services/motion.service';
import { LocationPage } from './location.page';
import { LocationPageModule } from './location.module';

vi.mock('@capacitor/app', () => ({ App: { addListener: vi.fn() } }));

it('makes the manual sensor start available again after foregrounding', async () => {
  const initial = { permission: 'pending', position: null, tracking: 'idle', availability: 'unknown',
    error: null, previous: false, loading: false };
  const state$ = new BehaviorSubject(initial);
  const start = vi.fn();
  let appState!: (state: { isActive: boolean }) => void;
  vi.mocked(App.addListener).mockImplementation(async (_, listener) => {
    appState = listener as unknown as typeof appState;
    return { remove: vi.fn() };
  });
  await TestBed.configureTestingModule({ imports: [LocationPageModule], providers: [
    { provide: GeolocationService, useValue: {
      state$, refresh: vi.fn(), stop: () => state$.next({ ...initial }),
    } },
    { provide: MotionService, useValue: {
      state$: new BehaviorSubject({ status: 'idle', reading: null, error: null }), start, stop: vi.fn(),
    } },
  ] }).compileComponents();
  const fixture = TestBed.createComponent(LocationPage);
  const page = fixture.componentInstance;
  await page.ionViewWillEnter();
  page.changeSection('sensors');
  fixture.detectChanges();
  await fixture.whenStable();
  const control = () => (fixture.nativeElement as HTMLElement)
    .querySelector<HTMLIonButtonElement>('app-motion-panel ion-button')!;
  expect(control().disabled).toBe(false);

  appState({ isActive: false });
  await fixture.whenStable();
  expect(control().disabled).toBe(true);
  appState({ isActive: true });
  await fixture.whenStable();
  expect(start).not.toHaveBeenCalled();
  expect(control().disabled).toBe(false);
});
