import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { StoppageTphComponent } from './component/stoppage-tph/stoppage-tph.component';

const routes: Routes = [
  { path: '', redirectTo: 'stoppage-tph', pathMatch: "full" },
  { path: 'stoppage-tph', component: StoppageTphComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StoppageTphRoutingModule { }
