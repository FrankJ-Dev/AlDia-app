import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular/lazy';
import { TabsPageRoutingModule } from './tabs-routing.module';
import { TabsPage } from './tabs.page';

@NgModule({ declarations: [TabsPage], imports: [CommonModule, IonicModule, TabsPageRoutingModule] })
export class TabsPageModule {}
