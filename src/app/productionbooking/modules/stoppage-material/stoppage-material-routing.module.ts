import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { StoppageMaterialManagementComponent } from './component/stoppage-material-management/stoppage-material-management.component';

const routes: Routes = [
  { path: '', redirectTo: 'stoppage-material', pathMatch: "full" },
  { path: 'stoppage-material', component: StoppageMaterialManagementComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StoppageMaterialRoutingModule { }
