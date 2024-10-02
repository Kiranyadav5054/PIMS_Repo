import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MaterialManagementComponent } from './component/material-management/material-management.component';

const routes: Routes = [
  { path: '', redirectTo: 'manage-material', pathMatch: "full" },
  { path: 'manage-material', component: MaterialManagementComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MaterialRoutingModule { }
