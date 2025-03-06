import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SectionMappingComponent } from './component/section-mapping/section-mapping.component';

const routes: Routes = [
  
  { path: 'section-mapping', component: SectionMappingComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SectionMappingRoutingModule { }
