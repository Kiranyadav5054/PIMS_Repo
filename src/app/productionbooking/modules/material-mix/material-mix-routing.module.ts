import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MaterialMixComponent } from './component/material-mix/material-mix.component';

const routes: Routes = [
  { path: '', redirectTo: 'material-mix', pathMatch: "full" },
  { path: 'material-mix', component: MaterialMixComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MaterialMixRoutingModule { }
