import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';
import { SharedModule } from '../../shared/shared.module';
import { TasksPageRoutingModule } from './tasks-routing.module';
import { TasksPage } from './tasks.page';

@NgModule({ declarations: [TasksPage], imports: [CommonModule, FormsModule, IonicModule, SharedModule, TasksPageRoutingModule] })
export class TasksPageModule {}
