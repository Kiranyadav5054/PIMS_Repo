import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BomsManagementComponent } from './component/bom-management/bom-management.component';
// import { MaterialMappingComponent } from './component/material-mapping/material-mapping.component';
// import { TabComponent } from './component/tab/tab.component';

const routes: Routes = [
  { path: '', redirectTo: 'tab', pathMatch: "full" },
  // { path: 'tab', component: TabComponent },
  { path: 'manage', component: BomsManagementComponent },
  // { path: 'mapping', component: MaterialMappingComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BomRoutingModule { }
