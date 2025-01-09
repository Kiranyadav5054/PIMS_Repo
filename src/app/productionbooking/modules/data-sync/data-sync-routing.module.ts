import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DataSyncComponent } from './component/data-sync/data-sync.component';

const routes: Routes = [
  { path: '', redirectTo: 'data-sync', pathMatch: "full" },
  { path: 'data-sync', component: DataSyncComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DataSyncRoutingModule { }
