import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabComponent } from './component/tab/tab.component';
import { SectionTypeManagementComponent } from './component/section-type-management/section-type-management.component';
import { SectionMasterManagementComponent } from './component/section-master-management/section-master-management.component';

const routes: Routes = [
  { path: '', redirectTo: 'section-tab', pathMatch: "full" },
  { path: 'section-tab', component: SectionMasterManagementComponent },
  { path: 'manage', component: SectionTypeManagementComponent },
  { path: 'mapping', component: SectionMasterManagementComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SectionRoutingModule { }
