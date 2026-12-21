import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      { path: 'home', loadChildren: () => import('../../home/home.module').then((module) => module.HomePageModule) },
      { path: 'tasks', loadChildren: () => import('../tasks/tasks.module').then((module) => module.TasksPageModule) },
      { path: 'location', loadChildren: () => import('../location/location.module').then(module => module.LocationPageModule) },
      { path: 'bluetooth', loadChildren: () => import('../bluetooth/bluetooth.module').then((module) => module.BluetoothPageModule) },
      { path: 'settings', loadChildren: () => import('../settings/settings.module').then((module) => module.SettingsPageModule) },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
];

@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] })
export class TabsPageRoutingModule {}
