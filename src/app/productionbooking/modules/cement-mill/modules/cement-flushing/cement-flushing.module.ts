import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CementFlushingRoutingModule } from './cement-flushing-routing.module';
import { TabMenuModule } from 'primeng/tabmenu';
import { BookingSharedModule } from '../../shared-module/cement-mill-shared.module';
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
import { RadioButtonModule } from 'primeng/radiobutton';
import { BookingManagementComponent } from './component/booking-management/booking-management.component';
import { PowerConsumptionDetailsComponent } from './component/power-consumption-details/power-consumption-details.component';
import { ProductionDetailsComponent } from './component/production-details/production-details.component';
import { OutputDetailsComponent } from './component/output-details/output-details.component';
import { ComponentConsumptionDetailsComponent } from './component/component-consumption-details/component-consumption-details.component';
import { ELogsComponent } from './component/e-logs/e-logs.component';
import { ProductionToMaterialComponent } from './component/production-to-material/production-to-material.component';
import { ELogsToMaterialComponent } from './component/e-logs-to-material/e-logs-to-material.component';
import { PowerConsumptionDetailsToMaterialComponent } from './component/power-consumption-details-to-material/power-consumption-details-to-material.component';
import { ComponentConsumptionDetailsToMaterialComponent } from './component/component-consumption-details-to-material/component-consumption-details-to-material.component';


@NgModule({
  declarations: [
    BookingManagementComponent,
    PowerConsumptionDetailsComponent,
    ProductionDetailsComponent,
    OutputDetailsComponent,
    ComponentConsumptionDetailsComponent,
    ELogsComponent,
    ProductionToMaterialComponent,
    ELogsToMaterialComponent,
    PowerConsumptionDetailsToMaterialComponent,
    ComponentConsumptionDetailsToMaterialComponent,
    ProductionToMaterialComponent,
    
  ],
  imports: [
    CommonModule,
    CementFlushingRoutingModule,
    TabMenuModule,
    BookingSharedModule,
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
export class CementFlushingModule { }
