import { TestBed } from '@angular/core/testing';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { Task } from '../models/task.model';
import { TaskActionsService } from './task-actions.service';
import { TaskService } from './task.service';

describe('TaskActionsService', () => {
  it.each(['cancel', 'backdrop', 'destructive'])('only removes after explicit confirmation: %s', async role => {
    const remove = vi.fn();
    const alert = { present: vi.fn(), onDidDismiss: async () => ({ role }) };
    TestBed.configureTestingModule({ providers: [
      { provide: TaskService, useValue: { remove } },
      { provide: AlertController, useValue: { create: async () => alert } },
      { provide: ToastController, useValue: {} },
    ] });
    await TestBed.inject(TaskActionsService).confirmRemove({ id: '1', title: 'Test' } as Task);
    expect(alert.present).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledTimes(role === 'destructive' ? 1 : 0);
  });

  it('shows a failed toggle to the user', async () => {
    const present = vi.fn();
    TestBed.configureTestingModule({ providers: [
      { provide: TaskService, useValue: { toggleCompleted: vi.fn().mockRejectedValue(new Error()) } },
      { provide: ToastController, useValue: { create: async () => ({ present }) } },
      { provide: AlertController, useValue: {} },
    ] });
    await TestBed.inject(TaskActionsService).toggle('1');
    expect(present).toHaveBeenCalledOnce();
  });
});
