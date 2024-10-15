import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MaterialWeighingElogComponent } from './component/material-weighing-elog/material-weighing-elog.component';

const routes: Routes = [
  { path: '', redirectTo: 'material-weighing-elog', pathMatch: "full" },
  { path: 'material-weighing-elog', component: MaterialWeighingElogComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MaterialWeighingElogRoutingModule { }
