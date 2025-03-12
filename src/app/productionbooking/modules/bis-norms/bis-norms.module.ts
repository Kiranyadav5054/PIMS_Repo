import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BisNormsRoutingModule } from './bis-norms-routing.module';
import { BisNormsComponent } from './component/bis-norms/bis-norms.component';
import { ToastModule } from 'primeng/toast';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TabViewModule } from 'primeng/tabview';
import { CheckboxModule } from 'primeng/checkbox';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { CalendarModule } from 'primeng/calendar';



@NgModule({
  declarations: [
    BisNormsComponent
  ],
  imports: [
    CommonModule,
    BisNormsRoutingModule,
    ToastModule,
    CommonModule,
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
export class BisNormsModule { }
