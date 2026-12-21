import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular/lazy';
import { SharedModule } from '../../shared/shared.module';
import { BluetoothPageRoutingModule } from './bluetooth-routing.module';
import { BluetoothPage } from './bluetooth.page';

@NgModule({ declarations: [BluetoothPage], imports: [CommonModule, IonicModule, SharedModule, BluetoothPageRoutingModule] })
export class BluetoothPageModule {}
