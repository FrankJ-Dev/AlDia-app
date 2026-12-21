import { Component, inject, OnInit } from '@angular/core';
import { TaskActionsService } from '../../core/services/task-actions.service';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { Task } from '../../core/models/task.model';
import { TaskService } from '../../core/services/task.service';

type TaskFilter = 'all' | 'pending' | 'completed';

@Component({
  selector: 'app-tasks',
  templateUrl: './tasks.page.html',
  styleUrls: ['./tasks.page.scss'],
  standalone: false,
})
export class TasksPage implements OnInit {
  readonly tasks$: Observable<Task[]> = this.taskService.tasks$;
  filter: TaskFilter = 'all';

  readonly actions = inject(TaskActionsService);

  constructor(readonly taskService: TaskService, private readonly router: Router) {}

  ngOnInit(): void {
    void this.taskService.load();
  }

  filtered(tasks: Task[]): Task[] {
    if (this.filter === 'pending') return tasks.filter((task) => !task.completed);
    if (this.filter === 'completed') return tasks.filter((task) => task.completed);
    return tasks;
  }

  count(tasks: Task[], filter: TaskFilter): number {
    return filter === 'all' ? tasks.length : tasks.filter((task) => task.completed === (filter === 'completed')).length;
  }

  openTask(task: Task): void {
    void this.router.navigate(['/task', task.id, 'edit'], { queryParams: { origin: 'tasks' } });
  }

  addTask(): void {
    void this.router.navigate(['/task', 'new'], { queryParams: { origin: 'tasks' } });
  }
}
