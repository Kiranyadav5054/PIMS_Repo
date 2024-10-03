import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MaterialMappingComponent } from './component/material-mapping/material-mapping.component';

const routes: Routes = [
  { path: '', redirectTo: 'material-mapping', pathMatch: "full" },
  { path: 'material-mapping', component: MaterialMappingComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MaterialMappingRoutingModule { }
