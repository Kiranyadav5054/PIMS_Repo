import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PlantManagementComponent } from './component/plant-management/plant-management.component';
import { PlantMappingComponent } from './component/plant-mapping/plant-mapping.component';
import { TabComponent } from './component/tab/tab.component';

const routes: Routes = [
  { path: '', redirectTo: 'tab', pathMatch: "full" },
  { path: 'tab', component: TabComponent },
  { path: 'manage', component: PlantManagementComponent },
  { path: 'mapping', component: PlantMappingComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PlantsRoutingModule { }
