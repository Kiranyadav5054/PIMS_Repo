import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MaterialRoutingModule } from './material-routing.module';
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
import { MaterialManagementComponent } from './component/material-management/material-management.component';


@NgModule({
  declarations: [
    MaterialManagementComponent
  ],
  imports: [
    CommonModule,
    MaterialRoutingModule,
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
    TooltipModule
  ]
})
export class MaterialModule { }
