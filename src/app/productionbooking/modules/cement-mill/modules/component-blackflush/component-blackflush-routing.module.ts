import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BookingManagementComponent } from './component/booking-management/booking-management.component';


const routes: Routes = [
  { path: '', redirectTo: 'manage', pathMatch: "full" },
  {
    path: 'manage', component: BookingManagementComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ComponentBlackflushRoutingModule { }
