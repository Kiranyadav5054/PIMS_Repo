import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { CommonModule } from '@angular/common';
import { RadioButtonModule } from 'primeng/radiobutton';

import { ComponentBlackflushRoutingModule } from './component-blackflush-routing.module';

//import { BookingManagementComponent } from '..component/booking-management/booking-management.component';
//import { PowerConsumptionDetailsComponent } from '../cement-mill/component/power-consumption-details/power-consumption-details.component';
//import { ProductionDetailsComponent } from '../cement-mill/component/production-details/production-details.component';
//import { OutputDetailsComponent } from '../cement-mill/component/output-details/output-details.component';
//import { ComponentConsumptionDetailsComponent } from '../cement-mill/component/component-consumption-details/component-consumption-details.component';
//import { ELogsComponent } from '../cement-mill/component/e-logs/e-logs.component';
import { BookingSharedModule } from '../../shared-module/cement-mill-shared.module';
import { BookingManagementComponent } from './component/booking-management/booking-management.component';
import { PowerConsumptionDetailsComponent } from './component/power-consumption-details/power-consumption-details.component';
import { ProductionDetailsComponent } from './component/production-details/production-details.component';
import { OutputDetailsComponent } from './component/output-details/output-details.component';
import { ComponentConsumptionDetailsComponent } from './component/component-consumption-details/component-consumption-details.component';
import { AdvancedBookingDetails } from './component/advanced-booking-details/app-advanced-booking-details.component';
import { ELogsComponent } from './component/e-logs/e-logs.component';

@NgModule({
  declarations: [
    BookingManagementComponent,
    PowerConsumptionDetailsComponent,
    ProductionDetailsComponent,
    OutputDetailsComponent,
    ComponentConsumptionDetailsComponent,
    ELogsComponent,
    AdvancedBookingDetails
  ],
  imports: [
    CommonModule,
    BookingSharedModule,
    ComponentBlackflushRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    TableModule,
    TagModule,
    ButtonModule,
    InputTextModule,
    TabViewModule,
    CheckboxModule,
    DropdownModule,
    DialogModule,
    CalendarModule,
    TabViewModule,
    ToastModule,
    RadioButtonModule
  ]
})
export class ComponentBlackflushModule { }
