import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';
import { TaskFormPageRoutingModule } from './task-form-routing.module';
import { TaskFormPage } from './task-form.page';

@NgModule({ declarations: [TaskFormPage], imports: [CommonModule, ReactiveFormsModule, IonicModule, TaskFormPageRoutingModule] })
export class TaskFormPageModule {}
