import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UnitManagementComponent } from './component/unit-management/unit-management.component';

const routes: Routes = [
  { path: '', redirectTo: 'manage', pathMatch: "full" },
  { path: 'manage', component: UnitManagementComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UnitRoutingModule { }
