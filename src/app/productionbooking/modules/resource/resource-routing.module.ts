import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ResourceManagementComponent } from './component/resource-management/resource-management.component';

const routes: Routes = [
  { path: '', redirectTo: 'manage-resource', pathMatch: "full" },
  { path: 'manage-resource', component: ResourceManagementComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ResourceRoutingModule { }
