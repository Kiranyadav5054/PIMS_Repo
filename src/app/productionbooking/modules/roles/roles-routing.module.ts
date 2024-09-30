import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RoleManagementComponent } from './component/role-management/role-management.component';

const routes: Routes = [
  { path: '', redirectTo: 'manage', pathMatch: "full" },
  { path: 'manage', component: RoleManagementComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RolesRoutingModule { }
