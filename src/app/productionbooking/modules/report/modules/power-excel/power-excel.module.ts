import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PowerExcelRoutingModule } from './power-excel-routing.module';
import { ExcelReportComponent } from './components/excel-report/excel-report.component';
import { TableModule } from 'primeng/table';
import { BookingSharedModule } from '../../shared-module/report-shared.module';
import { RadioButtonModule } from 'primeng/radiobutton';

@NgModule({
  declarations: [
    ExcelReportComponent
  ],
  imports: [
    CommonModule,
    PowerExcelRoutingModule,
    BookingSharedModule,
    TableModule,
    RadioButtonModule,
  ]
})
export class PowerExcelModule { }
