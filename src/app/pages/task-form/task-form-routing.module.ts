import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TaskFormPage } from './task-form.page';

const routes: Routes = [
  { path: 'new', component: TaskFormPage },
  { path: ':id/edit', component: TaskFormPage },
];

@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] })
export class TaskFormPageRoutingModule {}
