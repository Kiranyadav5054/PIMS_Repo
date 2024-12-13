import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MaterialWeighingElogNewRoutingModule } from './material-weighing-elog-new-routing.module';
import { MaterialWeighingElogNewComponent } from './component/material-weighing-elog-new/material-weighing-elog-new.component';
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


@NgModule({
  declarations: [
    MaterialWeighingElogNewComponent
  ],
  imports: [
    CommonModule,
    MaterialWeighingElogNewRoutingModule,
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
export class MaterialWeighingElogNewModule { }
