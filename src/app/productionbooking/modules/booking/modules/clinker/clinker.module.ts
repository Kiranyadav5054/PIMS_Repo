import { NgModule } from '@angular/core';

import { ClinkerRoutingModule } from './clinker-routing.module';
import { BookingManagementComponent } from './component/booking-management/booking-management.component';
import { PowerConsumptionDetailsComponent } from './component/power-consumption-details/power-consumption-details.component';
import { ProductionDetailsComponent } from './component/production-details/production-details.component';
import { OutputDetailsComponent } from './component/output-details/output-details.component';
import { ComponentConsumptionDetailsComponent } from './component/component-consumption-details/component-consumption-details.component';
import { ELogsComponent } from './component/e-logs/e-logs.component';
import { BookingSharedModule } from '../../shared-module/booking-shared.module';
import { CoalSpecificHeatComponent } from './component/coal-specific-heat/coal-specific-heat.component';
import { AfrSpecificHeatComponent } from './component/afr-specific-heat/afr-specific-heat.component';


@NgModule({
  declarations: [
    BookingManagementComponent,
    PowerConsumptionDetailsComponent,
    ProductionDetailsComponent,
    OutputDetailsComponent,
    ComponentConsumptionDetailsComponent,
    ELogsComponent,
    CoalSpecificHeatComponent,
    AfrSpecificHeatComponent
  ],
  imports: [
    ClinkerRoutingModule,
    BookingSharedModule
  ]
})
export class ClinkerModule { }
