import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EmsComponent } from './components/ems/ems.component';

const routes: Routes = [
  { path: '', redirectTo: 'migo', pathMatch: "full" },
  { path: 'ems', component: EmsComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EmsRoutingModule { }
