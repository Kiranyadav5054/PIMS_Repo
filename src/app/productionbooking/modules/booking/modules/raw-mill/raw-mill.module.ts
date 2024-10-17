import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RawMillRoutingModule } from './raw-mill-routing.module';

import { BookingManagementComponent } from './component/booking-management/booking-management.component';
import { PowerConsumptionDetailsComponent } from './component/power-consumption-details/power-consumption-details.component';
import { ComponentConsumptionDetailsComponent } from './component/component-consumption-details/component-consumption-details.component';
import { ELogsComponent } from './component/e-logs/e-logs.component';
import { OutputDetailsComponent } from './component/output-details/output-details.component';
import { ProductionDetailsComponent } from './component/production-details/production-details.component';

import { BookingSharedModule } from '../../shared-module/booking-shared.module';



@NgModule({
  declarations: [
    BookingManagementComponent,
    PowerConsumptionDetailsComponent,
    ProductionDetailsComponent,
    OutputDetailsComponent,
    ComponentConsumptionDetailsComponent,
    ELogsComponent
  ],
  imports: [
    RawMillRoutingModule,
    BookingSharedModule
  ]
})
export class RawMillModule { }
