import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BisNormsComponent } from './component/bis-norms/bis-norms.component';

const routes: Routes = [
  {path:'bis-norms',component:BisNormsComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BisNormsRoutingModule { }
