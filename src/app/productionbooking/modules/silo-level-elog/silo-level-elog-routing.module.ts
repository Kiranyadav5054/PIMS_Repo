import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SiloLevelElogComponent } from './component/silo-level-elog/silo-level-elog.component';

const routes: Routes = [
  { path: '', redirectTo: 'silo-level-elog', pathMatch: "full" },
  { path: 'silo-level-elog', component: SiloLevelElogComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SiloLevelElogRoutingModule { }
