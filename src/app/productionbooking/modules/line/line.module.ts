import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LineRoutingModule } from './line-routing.module';
import { LineManagementComponent } from './component/line-management/line-management.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { CheckboxModule } from 'primeng/checkbox';
import { TooltipModule } from 'primeng/tooltip';
import { DropdownModule } from 'primeng/dropdown';


@NgModule({
  declarations: [
    LineManagementComponent
  ],
  imports: [
    CommonModule,
    LineRoutingModule,
    ToastModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    TranslateModule,
    ButtonModule,
    InputTextModule,
    TagModule,
    DialogModule,
    CheckboxModule,
    TooltipModule,
    DropdownModule
  ]
})
export class LineModule { }
