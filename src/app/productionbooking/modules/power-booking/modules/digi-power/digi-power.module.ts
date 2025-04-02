import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DigiPowerRoutingModule } from './digi-power-routing.module';
import { BookingManagementComponent } from './component/booking-management/booking-management.component';
import { ComponentConsumptionDetailsComponent } from './component/component-consumption-details/component-consumption-details.component';
import { PowerConsumptionDetailsComponent } from './component/power-consumption-details/power-consumption-details.component';
import { ELogsComponent } from './component/e-logs/e-logs.component';
import { ProductionDetailsComponent } from './component/production-details/production-details.component';
import { PowerBookingSharedModule } from '../../shared-module/power-booking-shared.module';



@NgModule({
  declarations: [
    BookingManagementComponent,
    ComponentConsumptionDetailsComponent,
    PowerConsumptionDetailsComponent,
    ELogsComponent,
    ProductionDetailsComponent
  ],
  imports: [
    CommonModule,
    DigiPowerRoutingModule,
    PowerBookingSharedModule
  ]
})
export class DigiPowerModule { }
