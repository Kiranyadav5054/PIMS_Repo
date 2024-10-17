import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PowerBookingRoutingModule } from './power-booking-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { CalendarModule } from 'primeng/calendar';
import { TabComponent } from './component/tab/tab.component';
import { TabMenuModule } from 'primeng/tabmenu';


@NgModule({
  declarations: [
    
    TabComponent
  ],
  imports: [
    CommonModule,
    PowerBookingRoutingModule,
    ToastModule,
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
    TabMenuModule
  ]
})
export class PowerBookingModule { }
