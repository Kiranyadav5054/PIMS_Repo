import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StoppageMaterialRoutingModule } from './stoppage-material-routing.module';
import { StoppageMaterialManagementComponent } from './component/stoppage-material-management/stoppage-material-management.component';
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
    StoppageMaterialManagementComponent
  ],
  imports: [
    CommonModule,
    StoppageMaterialRoutingModule,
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
export class StoppageMaterialModule { }
