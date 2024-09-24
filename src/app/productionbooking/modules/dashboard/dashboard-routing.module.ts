import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SuperadmindashboardComponent } from './superadmindashboard/superadmindashboard.component';

const routes: Routes = [
  { path: '', redirectTo: 'superadmin', pathMatch: "full" },
  { path: 'superadmin', component: SuperadmindashboardComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DashboardRoutingModule { }
