import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular/lazy';
import { NetworkIndicatorComponent } from './components/network-indicator/network-indicator.component';
import { TaskCardComponent } from './components/task-card/task-card.component';

@NgModule({
  declarations: [NetworkIndicatorComponent, TaskCardComponent],
  imports: [CommonModule, IonicModule],
  exports: [NetworkIndicatorComponent, TaskCardComponent],
})
export class SharedModule {}
