import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FactorManagementComponent } from './component/factor-management/factor-management.component';

const routes: Routes = [
  { path: '', redirectTo: 'manage', pathMatch: "full" },
  { path: 'manage', component: FactorManagementComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FactorRoutingModule { }
