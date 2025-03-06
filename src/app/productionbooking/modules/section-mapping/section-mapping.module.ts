import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SectionMappingRoutingModule } from './section-mapping-routing.module';
import { SectionMappingComponent } from './component/section-mapping/section-mapping.component';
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
    SectionMappingComponent
  ],
  imports: [
    CommonModule,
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
       SectionMappingRoutingModule
  ]
})
export class SectionMappingModule { }
