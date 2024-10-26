import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MigoComponent } from './component/migo/migo.component';

const routes: Routes = [
  { path: '', redirectTo: 'migo', pathMatch: "full" },
  { path: 'migo', component: MigoComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MigoRoutingModule { }
