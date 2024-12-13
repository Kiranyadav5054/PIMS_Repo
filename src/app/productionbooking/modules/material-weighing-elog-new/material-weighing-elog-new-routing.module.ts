import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MaterialWeighingElogNewComponent } from './component/material-weighing-elog-new/material-weighing-elog-new.component';

const routes: Routes = [
  { path: '', redirectTo: 'material-weighing-elog-new', pathMatch: "full" },
  { path: 'material-weighing-elog-new', component: MaterialWeighingElogNewComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MaterialWeighingElogNewRoutingModule { }
