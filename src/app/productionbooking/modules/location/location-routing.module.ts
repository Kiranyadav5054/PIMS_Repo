import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LocationManagementComponent } from './component/location-management/location-management.component';

const routes: Routes = [
  { path: '', redirectTo: 'manage', pathMatch: "full" },
  { path: 'manage', component: LocationManagementComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LocationRoutingModule { }
