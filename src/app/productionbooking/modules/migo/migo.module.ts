import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MigoRoutingModule } from './migo-routing.module';
import { MigoComponent } from './component/migo/migo.component';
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
import { TooltipModule } from 'primeng/tooltip';
import { CalendarModule } from 'primeng/calendar';
import { MigoDetailsComponent } from './component/migo/migo-details/migo-details.component';


@NgModule({
  declarations: [
    MigoComponent,
    MigoDetailsComponent
  ],
  imports: [
    CommonModule,
    MigoRoutingModule,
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
    TooltipModule,
    CalendarModule
  ]
})
export class MigoModule { }
