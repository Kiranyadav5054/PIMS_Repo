import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LineManagementComponent } from './component/line-management/line-management.component';

const routes: Routes = [
  { path: '', redirectTo: 'manage', pathMatch: "full" },
  { path: 'manage', component: LineManagementComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LineRoutingModule { }
