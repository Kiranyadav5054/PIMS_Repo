import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BookingManagementComponent } from './component/booking-management/booking-management.component';
import { TabComponent } from './component/tab/tab.component';

const routes: Routes = [
  { path: '', redirectTo: 'manage', pathMatch: "full" },
  // { path: 'manage', component: BookingManagementComponent },
  {
    path: 'manage', component: TabComponent,
    children:[
      { path: '', loadChildren: () => import('./crusher/crusher.module').then(m => m.CrusherModule)},
      { path: 'crusher', loadChildren: () => import('./crusher/crusher.module').then(m => m.CrusherModule)},
      { path: 'raw-mill', loadChildren: () => import('./raw-mill/raw-mill.module').then(m => m.RawMillModule)}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BookingRoutingModule { }
