import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EmsTagMasterRoutingModule } from './ems-tag-master-routing.module';
import { EmsTagMasterComponent } from './component/ems-tag-master/ems-tag-master.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import {InputTextareaModule} from 'primeng/inputtextarea';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { CalendarModule } from 'primeng/calendar';

@NgModule({
  declarations: [
    EmsTagMasterComponent
  ],
  imports: [
    CommonModule,
    EmsTagMasterRoutingModule,
     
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
    CalendarModule,
  ]
})
export class EmsTagMasterModule { }
