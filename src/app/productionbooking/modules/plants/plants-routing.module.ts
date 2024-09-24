import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PlantManagementComponent } from './plant-management/plant-management.component';
import { PlantMappingComponent } from './plant-mapping/plant-mapping.component';

const routes: Routes = [
  { path: '', redirectTo: 'manage', pathMatch: "full" },
  { path: 'manage', component: PlantManagementComponent },
  { path: 'mapping', component: PlantMappingComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PlantsRoutingModule { }
