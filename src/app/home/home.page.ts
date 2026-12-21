import { Component, HostListener, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { Task } from '../core/models/task.model';
import { PreferencesService } from '../core/services/preferences.service';
import { TaskService } from '../core/services/task.service';
import { TaskActionsService } from '../core/services/task-actions.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  readonly tasks$: Observable<Task[]> = this.taskService.tasks$;
  readonly actions = inject(TaskActionsService);
  readonly profile$ = this.preferences.preferences$;
  private today = new Date();

  constructor(readonly taskService: TaskService, private readonly preferences: PreferencesService, private readonly router: Router) {}

  ngOnInit(): void {
    void this.taskService.load();
  }

  @HostListener('document:visibilitychange')
  @HostListener('document:resume')
  ionViewWillEnter(): void {
    this.today = new Date();
  }

  get todayLabel(): string {
    return this.today.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  pendingCount(tasks: Task[]): number {
    return tasks.filter((task) => !task.completed).length;
  }

  completedCount(tasks: Task[]): number {
    return tasks.filter((task) => task.completed).length;
  }

  progress(tasks: Task[]): number {
    return tasks.length ? Math.round((tasks.filter((task) => task.completed).length / tasks.length) * 100) : 0;
  }

  groups(tasks: Task[]): { label: string; tasks: Task[] }[] {
    const start = new Date(this.today).setHours(0, 0, 0, 0);
    const tomorrow = new Date(this.today).setHours(24, 0, 0, 0);
    const groups = ['Vencidas', 'Hoy', 'Próximas tareas', 'Sin fecha'].map(label => ({ label, tasks: [] as Task[] }));
    for (const task of tasks) {
      if (task.completed) continue;
      const due = task.dueAt ? Date.parse(task.dueAt) : null;
      const index = due === null ? 3 : due < start ? 0 : due < tomorrow ? 1 : 2;
      groups[index].tasks.push(task);
    }
    for (const group of groups.slice(0, 3)) {
      group.tasks.sort((a, b) => Date.parse(a.dueAt!) - Date.parse(b.dueAt!));
    }
    groups[2].tasks = groups[2].tasks.slice(0, 3);
    return groups.filter(group => group.tasks.length);
  }

  openTask(task: Task): void {
    void this.router.navigate(['/task', task.id, 'edit'], { queryParams: { origin: 'home' } });
  }

  addTask(): void {
    void this.router.navigate(['/task', 'new'], { queryParams: { origin: 'home' } });
  }
}
