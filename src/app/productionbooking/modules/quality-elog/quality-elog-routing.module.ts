import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { QualityElogComponent } from './component/quality-elog/quality-elog.component';

const routes: Routes = [
  { path: '', redirectTo: 'quality-elog', pathMatch: "full" },
  { path: 'quality-elog', component: QualityElogComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class QualityElogRoutingModule { }
