import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReportRoutingModule } from './report-routing.module';
import { TabComponent } from './component/tab/tab.component';
import { TabMenuModule } from 'primeng/tabmenu';


@NgModule({
  declarations: [
    TabComponent
  ],
  imports: [
    CommonModule,
    ReportRoutingModule,
    TabMenuModule
  ]
})
export class ReportModule { }
