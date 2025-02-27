import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductionMasterComponent } from './component/production-master/production-master.component';

const routes: Routes = [
  { path: 'production-master', component: ProductionMasterComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProductionMasterRoutingModule { }
