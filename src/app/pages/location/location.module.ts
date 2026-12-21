import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular/lazy';
import { SharedModule } from '../../shared/shared.module';
import { LocationPageRoutingModule } from './location-routing.module';
import { LocationPage } from './location.page';
import { MotionPanelComponent } from './motion-panel/motion-panel.component';
import { LocationMapComponent } from './location-map/location-map.component';

@NgModule({
  declarations: [LocationPage, LocationMapComponent, MotionPanelComponent],
  imports: [CommonModule, IonicModule, SharedModule, LocationPageRoutingModule],
})
export class LocationPageModule {}
