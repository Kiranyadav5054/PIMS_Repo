import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ExcelRoutingModule } from './excel-routing.module';
import { ExcelReportComponent } from './component/excel-report/excel-report.component';
import { BookingSharedModule } from '../../shared-module/report-shared.module';
import { RadioButtonModule } from 'primeng/radiobutton';
import { ExcelDesignComponent } from './component/excel-design/excel-design.component';
import { TableModule } from 'primeng/table';


@NgModule({
  declarations: [
    ExcelReportComponent,
    ExcelDesignComponent
  ],
  imports: [
    CommonModule,
    ExcelRoutingModule,
    BookingSharedModule,
    RadioButtonModule,
    TableModule
  ]
})
export class ExcelModule { }
