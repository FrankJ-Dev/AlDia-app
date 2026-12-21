import { inject, Injectable } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { Task } from '../models/task.model';
import { TaskService } from './task.service';

@Injectable({ providedIn: 'root' })
export class TaskActionsService {
  private readonly alerts = inject(AlertController);
  private readonly toasts = inject(ToastController);
  private readonly tasks = inject(TaskService);

  toggle(id: string): Promise<void> {
    return this.run(() => this.tasks.toggleCompleted(id), 'No se pudo cambiar el estado de la tarea.');
  }

  async confirmRemove(task: Task): Promise<void> {
    const alert = await this.alerts.create({
      header: 'Eliminar tarea',
      message: `¿Quieres eliminar "${task.title}"? Esta acción no se puede deshacer.`,
      buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: 'Eliminar', role: 'destructive' }],
    });
    await alert.present();
    if ((await alert.onDidDismiss()).role === 'destructive') {
      await this.run(() => this.tasks.remove(task.id), 'No se pudo eliminar la tarea.');
    }
  }

  private async run(action: () => Promise<void>, message: string): Promise<void> {
    try {
      await action();
    } catch {
      const toast = await this.toasts.create({ message, color: 'danger', duration: 3000 });
      await toast.present();
    }
  }
}
