import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';
import { SharedModule } from '../../shared/shared.module';
import { SettingsPageRoutingModule } from './settings-routing.module';
import { SettingsPage } from './settings.page';

@NgModule({ declarations: [SettingsPage], imports: [CommonModule, ReactiveFormsModule, IonicModule, SharedModule, SettingsPageRoutingModule] })
export class SettingsPageModule {}
