import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { PreferencesService } from '../../core/services/preferences.service';
import { TaskService } from '../../core/services/task.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: false,
})
export class SettingsPage implements OnInit {
  readonly tasks$ = this.taskService.tasks$;
  readonly profileForm = this.formBuilder.group({ name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(32)]] });
  profileError = '';
  clearError = '';

  constructor(
    private readonly formBuilder: FormBuilder,
    readonly preferences: PreferencesService,
    readonly taskService: TaskService,
    private readonly alertController: AlertController,
    private readonly toastController: ToastController,
  ) {}

  ngOnInit(): void {
    this.profileForm.patchValue({ name: this.preferences.get().name });
    void this.taskService.load();
  }

  retryProfile(): void {
    this.preferences.reload();
    if (!this.preferences.readError) this.profileForm.patchValue({ name: this.preferences.get().name });
  }

  async saveProfile(): Promise<void> {
    this.profileError = '';
    const name = this.profileForm.controls.name.value?.trim() ?? '';
    this.profileForm.patchValue({ name });
    this.profileForm.markAllAsTouched();
    if (this.profileForm.invalid) return;
    try {
      this.preferences.save({ ...this.preferences.get(), name });
    } catch {
      this.profileError = 'No se pudo guardar el nombre. Inténtalo de nuevo.';
      return;
    }
    const toast = await this.toastController.create({ message: 'Tu nombre se actualizó.', duration: 1800, position: 'bottom', color: 'success' });
    await toast.present();
  }

  async confirmClearData(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Borrar todas las tareas',
      message: 'Se eliminarán de forma permanente las tareas guardadas en este dispositivo. Tu nombre de perfil se conservará.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Borrar tareas', role: 'destructive' },
      ],
    });
    await alert.present();
    if ((await alert.onDidDismiss()).role !== 'destructive') return;
    this.clearError = '';
    try {
      await this.taskService.clearAll();
    } catch {
      this.clearError = 'No se pudieron borrar las tareas.';
    }
  }
}
