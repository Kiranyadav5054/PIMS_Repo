import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabComponent } from './component/tab/tab.component';

const routes: Routes = [
  { path: '', redirectTo: 'manage', pathMatch: "full" },
  {
    path: 'manage', component: TabComponent,
    children:[
      { path: 'cpp', loadChildren: () => import('./modules/cpp/cpp.module').then(m => m.CppModule)},
      { path: 'solar', loadChildren: () => import('./modules/solar/solar.module').then(m => m.SolarModule)},
      { path: 'whrs', loadChildren: () => import('./modules/whrs/whrs.module').then(m => m.WhrsModule)},
      { path: 'digi-power', loadChildren: () => import('./modules/digi-power/digi-power.module').then(m => m.DigiPowerModule)},
      
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PowerBookingRoutingModule { }
