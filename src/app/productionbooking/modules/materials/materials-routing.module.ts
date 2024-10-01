import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MaterialsManagementComponent } from './component/material-management/material-management.component';
// import { MaterialMappingComponent } from './component/material-mapping/material-mapping.component';
// import { TabComponent } from './component/tab/tab.component';

const routes: Routes = [
  { path: '', redirectTo: 'tab', pathMatch: "full" },
  // { path: 'tab', component: TabComponent },
  { path: 'manage', component: MaterialsManagementComponent },
  // { path: 'mapping', component: MaterialMappingComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MaterialsRoutingModule { }
