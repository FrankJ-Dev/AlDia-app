import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular/lazy';
import { TaskCategory, TaskDraft, TaskPriority } from '../../core/models/task.model';
import { TaskService } from '../../core/services/task.service';

function nonBlankTitle(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  return typeof value === 'string' && value.trim().length > 0 ? null : { required: true };
}

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.page.html',
  styleUrls: ['./task-form.page.scss'],
  standalone: false,
})
export class TaskFormPage implements OnInit {
  readonly categories: TaskCategory[] = ['Universidad', 'Trabajo', 'Personal', 'Proyectos', 'Otros'];
  readonly priorities: { value: TaskPriority; label: string; description: string }[] = [
    { value: 'low', label: 'Baja', description: 'Puede esperar' },
    { value: 'medium', label: 'Media', description: 'Importante' },
    { value: 'high', label: 'Alta', description: 'Prioritaria' },
  ];
  readonly form = this.formBuilder.group({
    title: ['', [nonBlankTitle, Validators.maxLength(80)]],
    description: ['', Validators.maxLength(300)],
    category: ['Personal' as TaskCategory, Validators.required],
    priority: ['medium' as TaskPriority, Validators.required],
    dueAt: [''],
  });
  taskId: string | null = null;
  isLoading = false;

  private get destination(): string {
    return this.route.snapshot.queryParamMap.get('origin') === 'home' ? '/tabs/home' : '/tabs/tasks';
  }

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly taskService: TaskService,
    private readonly toastController: ToastController,
  ) {}

  async ngOnInit(): Promise<void> {
    this.taskId = this.route.snapshot.paramMap.get('id');
    if (!this.taskId) return;

    let task;
    this.isLoading = true;
    try {
      task = await this.taskService.getById(this.taskId);
    } catch {
      await this.showToast('No se pudo cargar la tarea. Vuelve a intentarlo.', 'danger');
    } finally {
      this.isLoading = false;
    }
    if (!task) {
      await this.router.navigate([this.destination]);
      return;
    }
    this.form.patchValue({
      title: task.title,
      description: task.description,
      category: task.category,
      priority: task.priority,
      dueAt: task.dueAt ? this.toLocalInputValue(task.dueAt) : '',
    });
  }

  async save(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.isLoading) return;

    if (this.form.invalid) {
      await this.showToast('Revisa los campos marcados antes de guardar.', 'warning');
      return;
    }

    this.isLoading = true;
    try {
      const value = this.form.getRawValue();
      const dueAt = value.dueAt ? new Date(value.dueAt) : null;
      if (dueAt && Number.isNaN(dueAt.getTime())) {
        throw new Error('La fecha y hora no es válida.');
      }

      const draft: TaskDraft = {
        title: value.title!.trim(),
        description: value.description?.trim() ?? '',
        category: value.category!,
        priority: value.priority!,
        dueAt: dueAt ? dueAt.toISOString() : null,
      };

      const isEditing = this.taskId !== null;
      if (this.taskId) await this.taskService.update(this.taskId, draft);
      else await this.taskService.create(draft);

      await this.showToast(isEditing ? 'Cambios guardados.' : 'Tarea creada.', 'success');
      await this.router.navigate([this.destination]);
    } catch (error) {
      console.error('No se pudo guardar la tarea:', error);
      const message = error instanceof Error && error.message
        ? error.message
        : 'No se pudo guardar la tarea. Inténtalo de nuevo.';
      await this.showToast(message, 'danger');
    } finally {
      this.isLoading = false;
    }
  }

  cancel(): void {
    void this.router.navigate([this.destination]);
  }

  private async showToast(message: string, color: 'success' | 'warning' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2400,
      position: 'bottom',
      color,
    });
    await toast.present();
  }

  private toLocalInputValue(value: string): string {
    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60_000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }
}
