import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabComponent } from './component/tab/tab.component';
import { TagWiseReportComponent } from './modules/tag-wise-report/tag-wise-report.component';
import { AutoManualReportComponent } from './modules/auto-manual-report/auto-manual-report.component';
import { PowerManualTagComponent } from './modules/power-manual-tag/power-manual-tag.component';

const routes: Routes = [
  { path: '', redirectTo: 'view', pathMatch: "full" },
  {
    path: 'view', component: TabComponent,
    children:[
      // { path: 'crusher', loadChildren: () => import('./modules/crusher/crusher.module').then(m => m.CrusherModule)},
      // { path: 'raw-mill', loadChildren: () => import('./modules/raw-mill/raw-mill.module').then(m => m.RawMillModule)},
      // { path: 'coal-mill', loadChildren: () => import('./modules/coal-mill/coal-mill.module').then(m => m.CoalMillModule)},
      // { path: 'clinker', loadChildren: () => import('./modules/clinker/clinker.module').then(m => m.ClinkerModule)},
      { path: 'daily-report', loadChildren: () => import('./modules/excel/excel.module').then(m => m.ExcelModule)},
      { path: 'power-report', loadChildren: () => import('./modules/power-excel/power-excel.module').then(m => m.PowerExcelModule)},
      { path: 'tag-wise-report', component:TagWiseReportComponent},
      { path: 'auto-manual-report', component:AutoManualReportComponent},
      { path: 'power-manual-tag', component:PowerManualTagComponent},
      

      // { path: 'cement-flushing', loadChildren: () => import('./modules/cement-flushing/cement-flushing.module').then(m => m.CementFlushingModule)},
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportRoutingModule { }
