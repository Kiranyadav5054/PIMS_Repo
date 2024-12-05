import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SiloAllElogComponent } from './component/silo-all-elog/silo-all-elog.component';

const routes: Routes = [
  { path: '', redirectTo: 'silo-all-elog', pathMatch: "full" },
  { path: 'silo-all-elog', component: SiloAllElogComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SiloAllElogRoutingModule { }
