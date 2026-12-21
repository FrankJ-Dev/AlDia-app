import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { PreferencesService } from '../core/services/preferences.service';
import { Task } from '../core/models/task.model';

import { HomePageModule } from './home.module';
import { HomePage } from './home.page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePageModule, RouterModule.forRoot([])],
      providers: [{ provide: Storage, useValue: { create: async () => ({ get: async () => null }) } }],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows saved profile changes without recreating the page', () => {
    vi.spyOn(window.Storage.prototype, 'setItem').mockImplementation(() => undefined);
    TestBed.inject(PreferencesService).save({ name: 'Test', hapticsEnabled: false });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Test');
    expect(fixture.nativeElement.querySelector('.avatar-mini').textContent).toBe('T');
    vi.restoreAllMocks();
  });

  it('keeps overdue, today, future and undated tasks separate', () => {
    const task = (days: number | null, completed = false) => {
      const date = new Date();
      date.setDate(date.getDate() + (days ?? 0));
      return { completed, dueAt: days === null ? null : date.toISOString() } as Task;
    };
    const groups = component.groups([task(-3), task(-2), task(-1), task(0), task(3), task(1), task(null), task(1, true)]);
    expect(groups.map(group => [group.label, group.tasks.length])).toEqual([
      ['Vencidas', 3], ['Hoy', 1], ['Próximas tareas', 2], ['Sin fecha', 1],
    ]);
    expect(groups[2].tasks[0].dueAt! < groups[2].tasks[1].dueAt!).toBe(true);
  });
});
