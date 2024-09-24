import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DashboardRoutingModule } from './dashboard-routing.module';
import { SuperadmindashboardComponent } from './superadmindashboard/superadmindashboard.component';
import { TableModule } from 'primeng/table';
import { MenuModule } from 'primeng/menu';
import { ButtonModule } from 'primeng/button';
import {ChartModule} from 'primeng/chart';


@NgModule({
  declarations: [
    SuperadmindashboardComponent
  ],
  imports: [
    CommonModule,
    DashboardRoutingModule,
    TableModule,
    MenuModule,
    ButtonModule,
    ChartModule
  ]
})
export class DashboardModule { }
