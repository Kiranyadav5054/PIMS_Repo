import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EmsTagMasterComponent } from './component/ems-tag-master/ems-tag-master.component';

const routes: Routes = [
    { path: 'ems-tag-master', component: EmsTagMasterComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EmsTagMasterRoutingModule { }
