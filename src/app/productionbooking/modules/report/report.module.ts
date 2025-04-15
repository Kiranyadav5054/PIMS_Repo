import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReportRoutingModule } from './report-routing.module';
import { TabComponent } from './component/tab/tab.component';
import { TabMenuModule } from 'primeng/tabmenu';
import { TagWiseReportComponent } from './modules/tag-wise-report/tag-wise-report.component';
import { TableModule } from 'primeng/table';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { AutoManualReportComponent } from './modules/auto-manual-report/auto-manual-report.component';
import { PowerManualTagComponent } from './modules/power-manual-tag/power-manual-tag.component';


@NgModule({
  declarations: [
    TabComponent,
    TagWiseReportComponent,
    AutoManualReportComponent,
    PowerManualTagComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ReportRoutingModule,
    TabMenuModule,
    TableModule,
    CalendarModule,
    DropdownModule,
    TranslateModule,
    ToastModule,
    InputTextModule,
    DialogModule
  ]
})
export class ReportModule { }
