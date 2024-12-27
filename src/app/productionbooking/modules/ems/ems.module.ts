import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EmsRoutingModule } from './ems-routing.module';
import { EmsComponent } from './components/ems/ems.component';
import { EmsDetailsComponent } from './components/ems-details/ems-details.component';
import { TableModule } from 'primeng/table';
import { TabMenuModule } from 'primeng/tabmenu';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TabViewModule } from 'primeng/tabview';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { RadioButtonModule } from 'primeng/radiobutton';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';


@NgModule({
  declarations: [
    EmsComponent,
    EmsDetailsComponent
  ],
  imports: [
    CommonModule,
    EmsRoutingModule,
    TableModule,
    TabMenuModule,
    ButtonModule,
    CalendarModule,
    CheckboxModule,
    DialogModule,
    DropdownModule,
    InputTextModule,
    TabViewModule,
    TagModule,
    ToastModule,
    ReactiveFormsModule,
    TranslateModule,
    RadioButtonModule,
    FormsModule,

  ]
})
export class EmsModule { }
