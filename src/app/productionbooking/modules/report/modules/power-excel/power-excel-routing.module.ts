import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ExcelReportComponent } from './components/excel-report/excel-report.component';

const routes: Routes = [
  { path: '', redirectTo: 'excel', pathMatch: "full" },
  {
    path: 'excel', component: ExcelReportComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PowerExcelRoutingModule { }
