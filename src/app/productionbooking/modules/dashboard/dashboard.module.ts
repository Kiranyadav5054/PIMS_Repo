import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DashboardRoutingModule } from './dashboard-routing.module';
import { SuperadmindashboardComponent } from './superadmindashboard/superadmindashboard.component';


@NgModule({
  declarations: [
    SuperadmindashboardComponent
  ],
  imports: [
    CommonModule,
    DashboardRoutingModule
  ]
})
export class DashboardModule { }
